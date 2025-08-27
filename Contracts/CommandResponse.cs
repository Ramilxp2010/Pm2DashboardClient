namespace Pm2DashboardClient.Contracts
{
    public class CommandResponse
    {
        public string Type { get; set; } = "";
        public string Action { get; set; } = "";
        public string AppName { get; set; } = "";
        public bool Success { get; set; }
        public string Message { get; set; } = "";
    }
}
