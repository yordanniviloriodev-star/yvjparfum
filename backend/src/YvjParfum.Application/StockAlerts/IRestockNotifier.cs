namespace YvjParfum.Application.StockAlerts;

// Contrato para enviar el aviso de reposición.
// Cuando haya una cuenta de WhatsApp Business Platform, se crea una implementación que envíe el mensaje sola.
public interface IRestockNotifier
{
    // Devuelve true si el mensaje se envió; false si hay que avisar manualmente.
    Task<bool> TrySendAsync(string phoneNumber, string message);
}
