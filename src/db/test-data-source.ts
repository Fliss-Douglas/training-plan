import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";

export const TestDataSource = new DataSource({
    type: "postgres",
    host: "localhost",
    port: 5432, // Same as dev
    username: "user_service",
    password: "password",
    database: "users_test", // Separate test database
    entities: [User],
    synchronize: true, // Auto-create schema for tests
    dropSchema: true, // Drop schema before each test run
    logging: false,
});