import "reflect-metadata";
import { TestDataSource } from "../db/test-data-source";
import { createUserResolvers } from "../resolvers/userResolver";
import { User } from "../entities/User";
import { UserInputError } from "apollo-server-errors";

describe("User Integration Tests", () => {
    // Create resolvers with test data source
    let userResolvers: ReturnType<typeof createUserResolvers>;

    beforeAll(async () => {
        // Initialize test database
        await TestDataSource.initialize();

        // Inject test data source
        userResolvers = createUserResolvers(TestDataSource);
    });

    afterAll(async () => {
        await TestDataSource.destroy();
    });

    beforeEach(async () => {
        // Clear all data before each test
        const userRepository = TestDataSource.getRepository(User);
        await userRepository.clear();
    });

    describe("createUser mutation", () => {
        it("should create a user with valid input", async () => {
            const input = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
            };

            // Call the resolver 
            const result = await userResolvers.Mutation.createUser(null, { input });

            expect(result).toBeDefined();
            expect(result.id).toBeDefined();
            expect(result.firstName).toBe("John");
            expect(result.lastName).toBe("Doe");
            expect(result.email).toBe("john.doe@example.com");

            // Verify user was actually saved to database
            const userRepository = TestDataSource.getRepository(User);
            const savedUser = await userRepository.findOne({
                where: { email: input.email },
            });
            expect(savedUser).toBeDefined();
            expect(savedUser?.firstName).toBe("John");
        });

        it("should throw error for duplicate email", async () => {
            const input = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
            };

            // Create first user
            await userResolvers.Mutation.createUser(null, { input });

            // Try to create duplicate
            await expect(
                userResolvers.Mutation.createUser(null, { input })
            ).rejects.toThrow(UserInputError);
        });

        it("should throw validation error for invalid email", async () => {
            const input = {
                firstName: "John",
                lastName: "Doe",
                email: "invalid-email",
            };

            await expect(
                userResolvers.Mutation.createUser(null, { input })
            ).rejects.toThrow("Validation failed");
        });

        it("should throw validation error for empty firstName", async () => {
            const input = {
                firstName: "",
                lastName: "Doe",
                email: "john.doe@example.com",
            };

            await expect(
                userResolvers.Mutation.createUser(null, { input })
            ).rejects.toThrow("First name is required");
        });

        it("should throw validation error for firstName too long", async () => {
            const input = {
                firstName: "a".repeat(51),
                lastName: "Doe",
                email: "john.doe@example.com",
            };

            await expect(
                userResolvers.Mutation.createUser(null, { input })
            ).rejects.toThrow("First name must be between 1 and 50 characters");
        });
    });
});