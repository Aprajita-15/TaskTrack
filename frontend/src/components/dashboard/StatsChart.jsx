export default function StatsChart({
  tasksByStatus = [],
  tasksByPriority = [],
  completionRate = 0,
  totalTasks = 0,
}) {
  const statusColors = {
    Pending: { stroke: '#f59e0b', bg: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700' },
    'In Progress': { stroke: '#3b82f6', bg: 'bg-blue-500', soft: 'bg-blue-50 text-blue-700' },
    Completed: { stroke: '#10b981', bg: 'bg-emerald-500', soft: 'bg-emerald-50 text-emerald-700' },
  };

  const priorityColors = {
    High: 'bg-rose-500',
    Medium: 'bg-amber-500',
    Low: 'bg-slate-400',
  };

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Task Completion & Status Donut */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Task Completion Statistics
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across workflow stages
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
            {completionRate}% Complete
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="16"
              />
              {totalTasks > 0 &&
                tasksByStatus.map((item) => {
                  const segmentLength = (item.count / totalTasks) * circumference;
                  const strokeDasharray = `${segmentLength} ${circumference}`;
                  const strokeDashoffset = -cumulativeOffset;
                  cumulativeOffset += segmentLength;
                  const color = statusColors[item.label]?.stroke || '#6366f1';

                  if (item.count === 0) return null;

                  return (
                    <circle
                      key={item.label}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={color}
                      strokeWidth="16"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="butt"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">
                {totalTasks}
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Total Tasks
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-3">
            {tasksByStatus.map((item) => {
              const pct =
                totalTasks > 0 ? Math.round((item.count / totalTasks) * 100) : 0;
              const style = statusColors[item.label] || statusColors.Pending;

              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${style.bg}`} />
                      <span className="font-medium text-slate-700">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-slate-600 font-medium">
                      {item.count}{' '}
                      <span className="text-slate-400 text-xs">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${style.bg} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tasks by Priority Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-slate-900">
            Tasks by Priority
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Workload breakdown by urgency level
          </p>
        </div>

        <div className="space-y-4">
          {tasksByPriority.map((item) => {
            const pct =
              totalTasks > 0 ? Math.round((item.count / totalTasks) * 100) : 0;
            const barColor = priorityColors[item.label] || 'bg-indigo-500';

            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.label} Priority
                  </span>
                  <span className="text-slate-600 font-semibold">
                    {item.count}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      ({pct}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Calculated live from MongoDB records</span>
          <span className="font-medium text-slate-700">
            {totalTasks} tracked items
          </span>
        </div>
      </div>
    </div>
  );
}
