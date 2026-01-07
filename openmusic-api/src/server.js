require("dotenv").config();

const Hapi = require("@hapi/hapi");
const Jwt = require("@hapi/jwt");
const path = require("path");
const Inert = require("@hapi/inert");
const ClientError = require("./exceptions/ClientError");

// Albums & Songs (V1)
const albums = require("./api/albums");
const AlbumsService = require("./services/postgres/AlbumsService");
const AlbumsValidator = require("./validator/albums");
const songs = require("./api/songs");
const SongsService = require("./services/postgres/SongsService");
const SongsValidator = require("./validator/songs");

// Users & Authentications (V2)
const users = require("./api/users");
const UsersService = require("./services/postgres/UsersService");
const UsersValidator = require("./validator/users");
const authentications = require("./api/authentications");
const AuthenticationsService = require("./services/postgres/AuthenticationsService");
const AuthenticationsValidator = require("./validator/authentications");
const TokenManager = require("./tokenize/TokenManager");

// Playlists & Collaborations (V2 Tahap 2)
const playlists = require("./api/playlists");
const PlaylistsService = require("./services/postgres/PlaylistsService");
const PlaylistsValidator = require("./validator/playlists");
const collaborations = require("./api/collaborations");
const CollaborationsService = require("./services/postgres/CollaborationsService");
const CollaborationsValidator = require("./validator/collaborations");

// V3: Exports (RabbitMQ)
const _exports = require("./api/exports");
const ProducerService = require("./services/rabbitmq/ProducerService");
const ExportsValidator = require("./validator/exports");

// V3: Uploads (Storage)
const uploads = require("./api/uploads");
const StorageService = require("./services/storage/StorageService");
const UploadsValidator = require("./validator/uploads");

// V3: Album Likes & Caching (Redis)
const albumLikes = require("./api/albumLikes");
const AlbumLikesService = require("./services/postgres/AlbumLikesService");
const CacheService = require("./services/redis/CacheService");

const init = async () => {
  // Inisialisasi Service dasar
  const cacheService = new CacheService(); // Kriteria 4
  const collaborationsService = new CollaborationsService();
  const playlistsService = new PlaylistsService(collaborationsService);
  const albumsService = new AlbumsService();
  const songsService = new SongsService();
  const usersService = new UsersService();
  const authenticationsService = new AuthenticationsService();

  // Inisialisasi Service V3
  const albumLikesService = new AlbumLikesService(cacheService); // Kriteria 3 & 4
  const storageService = new StorageService(
    path.resolve(__dirname, "api/uploads/file/images")
  ); // Kriteria 2
  const producerService = ProducerService; // Kriteria 1

  const server = Hapi.server({
    port: process.env.PORT,
    host: process.env.HOST,
    routes: {
      cors: {
        origin: ["*"],
      },
    },
  });

  // 1. Registrasi plugin eksternal
  await server.register([
    { plugin: Jwt },
    { plugin: Inert }, // Diperlukan untuk melayani file statis (Uploads)
  ]);

  // 2. Mendefinisikan strategi autentikasi JWT
  server.auth.strategy("openmusic_jwt", "jwt", {
    keys: process.env.ACCESS_TOKEN_KEY,
    verify: {
      aud: false,
      iss: false,
      sub: false,
      maxAgeSec: process.env.ACCESS_TOKEN_AGE || 3600,
    },
    validate: (artifacts) => ({
      isValid: true,
      credentials: {
        id: artifacts.decoded.payload.id,
      },
    }),
  });

  // 3. Registrasi Plugin API
  await server.register([
    {
      plugin: albums,
      options: {
        service: albumsService,
        validator: AlbumsValidator,
      },
    },
    {
      plugin: songs,
      options: {
        service: songsService,
        validator: SongsValidator,
      },
    },
    {
      plugin: users,
      options: {
        service: usersService,
        validator: UsersValidator,
      },
    },
    {
      plugin: authentications,
      options: {
        authenticationsService,
        usersService,
        tokenManager: TokenManager,
        validator: AuthenticationsValidator,
      },
    },
    {
      plugin: playlists,
      options: {
        service: playlistsService,
        songsService: songsService,
        validator: PlaylistsValidator,
      },
    },
    {
      plugin: collaborations,
      options: {
        collaborationsService,
        playlistsService,
        usersService: usersService,
        validator: CollaborationsValidator,
      },
    },
    // Plugin Baru V3
    {
      plugin: _exports, // Kriteria 1
      options: {
        service: producerService,
        playlistsService,
        validator: ExportsValidator,
      },
    },
    {
      plugin: uploads, // Kriteria 2
      options: {
        service: storageService,
        albumsService,
        validator: UploadsValidator,
      },
    },
    {
      plugin: albumLikes, // Kriteria 3 & 4
      options: {
        service: albumLikesService,
        validator: null, // Jika Anda tidak menggunakan validator khusus untuk likes
      },
    },
  ]);

  // Penanganan error global (Kriteria 5)
  server.ext("onPreResponse", (request, h) => {
    const { response } = request;

    if (response instanceof Error) {
      if (response instanceof ClientError) {
        const newResponse = h.response({
          status: "fail",
          message: response.message,
        });
        newResponse.code(response.statusCode);
        return newResponse;
      }

      if (!response.isServer) {
        return h.continue;
      }

      const newResponse = h.response({
        status: "error",
        message: "terjadi kegagalan pada server kami",
      });
      newResponse.code(500);
      console.error(response);
      return newResponse;
    }

    return h.continue;
  });

  await server.start();
  console.log(`Server berjalan pada ${server.info.uri}`);
};

init();
