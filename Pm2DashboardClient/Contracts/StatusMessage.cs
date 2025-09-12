using System.Text.Json.Serialization;

namespace Pm2DashboardClient.Contracts
{
    public class StatusMessage
    {
        [JsonPropertyName("type")]
        public string Type { get; set; } = "";


        [JsonPropertyName("appName")]
        public string AppName { get; set; } = "";

        [JsonPropertyName("newStatus")]
        public string NewStatus { get; set; } = "";
    }
}
