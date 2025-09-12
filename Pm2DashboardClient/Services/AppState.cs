using Pm2DashboardClient.Contracts;

namespace Pm2DashboardClient.Services
{
    public class AppState
    {
        private readonly Dictionary<string, AppInfo> _apps = new();
        private readonly Dictionary<string, List<LogMessage>> _logs = new();
        private const int MaxLogsPerApp = 500;

        public event Action? OnChange;
        public IReadOnlyList<AppInfo> Apps => _apps.Values.ToList();

        public void AddLog(LogMessage log)
        {
            if (!_logs.TryGetValue(log.AppName, out var appLogs))
            {
                appLogs = new List<LogMessage>();
                _logs[log.AppName] = appLogs;
            }

            appLogs.Add(log);

            if (appLogs.Count > MaxLogsPerApp)
                appLogs.RemoveAt(0);
        }

        public IEnumerable<LogMessage> GetLogs(string appName) =>
            _logs.TryGetValue(appName, out var logs)
                ? logs
                : Enumerable.Empty<LogMessage>();

        public void UpdateAppList(List<AppInfo> apps)
        {
            _apps.Clear();
            foreach (var app in apps)
                _apps[app.Name] = app;
            NotifyStateChanged();
        }

        public void UpdateStatus(StatusMessage status)
        {
            if (_apps.ContainsKey(status.AppName))
            {
                _apps[status.AppName].Status = status.NewStatus;
                NotifyStateChanged();
            }
        }

        public void ClearLogs(string appName)
        {
            if (_logs.ContainsKey(appName))
                _logs[appName].Clear();
            NotifyStateChanged();
        }

        private void NotifyStateChanged() => OnChange?.Invoke();
    }
}
