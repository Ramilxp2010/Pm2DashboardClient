using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using MudBlazor.Services;
using Pm2DashboardClient.Services;
using Pm2DashboardClient;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadContent>("head::after");

builder.Services.AddMudServices();
builder.Services.AddSingleton<WebSocketService>();
builder.Services.AddSingleton<AppState>();

await builder.Build().RunAsync();