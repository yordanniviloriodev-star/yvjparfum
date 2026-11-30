using YvjParfum.Application.StockAlerts;

namespace YvjParfum.Infrastructure.Notifications;

// Implementación provisional: no envía nada y responde "false",
// así los avisos quedan pendientes y el administrador los envía desde el panel con un clic.
// Con una cuenta de WhatsApp Business Platform se reemplaza por una clase que llame a su API.
public class ManualRestockNotifier : IRestockNotifier
{
    public Task<bool> TrySendAsync(string phoneNumber, string message) => Task.FromResult(false);
}
