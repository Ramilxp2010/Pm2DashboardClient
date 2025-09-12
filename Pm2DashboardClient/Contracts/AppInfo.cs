using System.Text.Json.Serialization;

namespace Pm2DashboardClient.Contracts
{
    public class AppInfo
    {
        [JsonPropertyName("name")]
        public string Name { get; set; }

        [JsonPropertyName("pid")]
        public int Pid { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("uptime")]
        public long Uptime { get; set; }

        [JsonPropertyName("cpu")]
        public double Cpu { get; set; }

        //[JsonPropertyName("memory")]
        //public double Memory { get; set; } // может быть строкой или числом — оставим string

        [JsonPropertyName("version")]
        public string Version { get; set; }

        [JsonPropertyName("restarts")]
        public int Restarts { get; set; }

        [JsonPropertyName("unstableRestarts")]
        public int UnstableRestarts { get; set; }
    }
}
