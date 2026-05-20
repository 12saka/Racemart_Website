import { Bell, CheckCircle2, Truck } from "lucide-react";

const messages = [
  {
    icon: Truck,
    title: "Delivery update",
    body: "Your next order is being prepared for rider pickup.",
    time: "2 min ago"
  },
  {
    icon: CheckCircle2,
    title: "Payment ready",
    body: "M-Pesa, card, and pay-on-delivery options are available at checkout.",
    time: "Today"
  },
  {
    icon: Bell,
    title: "Flash deal alert",
    body: "Electronics and supermarket bundles have new Racemart deals.",
    time: "Today"
  }
];

export default function MessagePanel() {
  return (
    <section className="customer-panel message-panel">
      <div className="panel-title">
        <h2>Messages</h2>
        <span>3 new</span>
      </div>
      {messages.map(({ icon: Icon, title, body, time }) => (
        <article className="message-row" key={title}>
          <Icon size={20} />
          <div>
            <strong>{title}</strong>
            <p>{body}</p>
          </div>
          <small>{time}</small>
        </article>
      ))}
    </section>
  );
}
