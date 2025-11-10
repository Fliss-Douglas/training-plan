import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: "localhost",
    port: 5432,
    username: "user_service",
    password: "password",
    database: "users",
    entities: [User],
    migrations: ["src/db/migrations/*.ts"],
    synchronize: false,
});