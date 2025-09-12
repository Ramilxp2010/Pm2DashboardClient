using System.Text.Json.Serialization;

namespace Pm2DashboardClient.Contracts
{
    public class LogMessage
    {
        [JsonPropertyName("type")]
        public string Type { get; set; }   // "log"

        [JsonPropertyName("appName")]
        public string AppName { get; set; } // например, "DDS"

        [JsonPropertyName("logType")]
        public string LogType { get; set; } // "out" или "err"

        [JsonPropertyName("data")]
        public string Data { get; set; }    // текст лога

        [JsonPropertyName("timestamp")]
        public string Timestamp { get; set; } // "2025-08-26T13:10:26.708Z"
    }
}
