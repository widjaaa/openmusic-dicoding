require("dotenv").config();
const amqp = require("amqplib");
const PlaylistsService = require("./PlaylistsService");
const MailSender = require("./MailSender");
const Listener = require("./Listener"); 

const init = async () => {
  const playlistsService = new PlaylistsService();
  const mailSender = new MailSender();
  const listener = new Listener(playlistsService, mailSender); // Instance Listener

  const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
  const channel = await connection.createChannel();

  const queue = "export:playlists";
  await channel.assertQueue(queue, { durable: true });

  // Binding fungsi listen milik listener ke consumer RabbitMQ
  channel.consume(queue, listener.listen, { noAck: true });

  console.log(`Consumer berjalan pada queue: ${queue}`);
};

init();
