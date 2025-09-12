using Pm2DashboardClient.Contracts;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;

namespace Pm2DashboardClient.Services
{
    public class WebSocketService : IAsyncDisposable
    {
        private readonly ClientWebSocket _ws = new ClientWebSocket();
        private readonly CancellationTokenSource _cts = new CancellationTokenSource();
        public event Action<List<AppInfo>> OnAppListReceived;
        public event Action<LogMessage> OnLogReceived;
        public event Action<StatusMessage> OnStatusReceived;
        public event Action<CommandResponse> OnCommandResponseReceived;
        public event Action<string> OnError;

        public async Task ConnectAsync(string uri)
        {
            if (_ws.State == WebSocketState.Open)
                return;

            await _ws.ConnectAsync(new Uri(uri), CancellationToken.None);
            await Task.Run(() => ReceiveMessages());
            await SendAsync(new { type = "getAppList" });
        }

        private async Task ReceiveMessages()
        {
            string message = string.Empty;
            var buffer = new byte[ushort.MaxValue];
            while (_ws.State == WebSocketState.Open && !_cts.Token.IsCancellationRequested)
            {
                var result = await _ws.ReceiveAsync(new ArraySegment<byte>(buffer), _cts.Token);
                if (result.MessageType == WebSocketMessageType.Text)
                {
                    message += Encoding.UTF8.GetString(buffer, 0, result.Count);
                    if (!result.EndOfMessage)
                        continue;

                    try
                    {
                        var json = JsonDocument.Parse(message);
                        var type = json.RootElement.GetProperty("type").GetString();
                        switch (type)
                        {
                            case "appList":
                                var apps = JsonSerializer.Deserialize<List<AppInfo>>(json.RootElement.GetProperty("data").GetRawText());
                                OnAppListReceived?.Invoke(apps ?? new List<AppInfo>());
                                break;
                            case "log":
                                var log = JsonSerializer.Deserialize<LogMessage>(message);
                                OnLogReceived?.Invoke(log);
                                break;
                            case "status":
                                var status = JsonSerializer.Deserialize<StatusMessage>(message);
                                OnStatusReceived?.Invoke(status);
                                break;
                            case "commandResponse":
                                var response = JsonSerializer.Deserialize<CommandResponse>(message);
                                OnCommandResponseReceived?.Invoke(response);
                                break;
                            case "error":
                                OnError?.Invoke(json.RootElement.GetProperty("message").GetString());
                                break;
                        }
                    }
                    catch (Exception ex)
                    {
                        OnError?.Invoke($"Error parsing message: {ex.Message}");
                    }
                    finally
                    {
                        message = string.Empty;
                    }
                }
            }
        }

        public async Task SendAsync<T>(T message)
        {
            if (_ws.State == WebSocketState.Open)
            {
                var json = JsonSerializer.Serialize(message);
                var bytes = Encoding.UTF8.GetBytes(json);
                await _ws.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, true, CancellationToken.None);
            }
        }

        public async ValueTask DisposeAsync()
        {
            _cts.Cancel();
            if (_ws.State == WebSocketState.Open)
                await _ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "Closing", CancellationToken.None);
            _ws.Dispose();
            _cts.Dispose();
        }
    }
}
