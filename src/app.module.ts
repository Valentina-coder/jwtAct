import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductosModule } from './productos/productos.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // Carga variables del archivo .env y las expone globalmente
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a MySQL usando TypeORM con parámetros desde el .env
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST, 'localhost'
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME ||'mysql',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true, // cambia a true solo en desarrollo si quieres que cree/actualice tablas automáticamente
    }),

    ProductosModule,

    AuthModule,

    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
