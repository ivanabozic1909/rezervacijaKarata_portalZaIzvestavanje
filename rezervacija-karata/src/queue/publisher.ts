
import amqp from "amqplib";

const RABBIT_URL = process.env.RABBITMQ_URL || "amqp://rabbitmq";
const EXCHANGE = "rezervacije_exchange";

export async function publishEvent(data: any) {
  const connection = await amqp.connect(RABBIT_URL);
  const channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE, "fanout", { durable: true });

  channel.publish(
    EXCHANGE,
    "",
    Buffer.from(JSON.stringify(data))
  );

  await channel.close();
  await connection.close();
}