import { createUserResolvers } from "./userResolver";
import { User } from "../entities/User";
import { DataSource, Repository } from "typeorm";
import { UserInputError } from "apollo-server";

describe("User Resolver", () => {
    let mockRepository: jest.Mocked<Repository<User>>;
    let mockDataSource: jest.Mocked<DataSource>;
    let userResolvers: ReturnType<typeof createUserResolvers>;
    let mockCreate: jest.Mock;
    let mockFindOne: jest.Mock;
    let mockSave: jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();

        // create mock functions
        mockCreate = jest.fn();
        mockFindOne = jest.fn();
        mockSave = jest.fn();

        // setup mock repository 
        mockRepository = {
            create: mockCreate,
            findOne: mockFindOne,
            save: mockSave
        } as unknown as jest.Mocked<Repository<User>>;

        // create mock data source 
        mockDataSource = {
            getRepository: jest.fn().mockReturnValue(mockRepository)
        } as unknown as jest.Mocked<DataSource>;

        // inject the mock data source into resolvers 
        userResolvers = createUserResolvers(mockDataSource);
    });


    describe("createUser mutation", () => {
        const validInput = {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com"
        };

        it("Should successfully create a user with valid input", async () => {
            const mockUser = Object.assign(new User(), {
                id: "123",
                ...validInput,
            });

            mockCreate.mockReturnValue(mockUser);
            mockFindOne.mockResolvedValue(null);
            mockSave.mockResolvedValue(mockUser);

            const result = await userResolvers.Mutation.createUser(
                {},
                { input: validInput }
            );

            expect(mockDataSource.getRepository).toHaveBeenCalledWith(User);
            expect(mockCreate).toHaveBeenCalledWith(validInput);
            expect(mockFindOne).toHaveBeenCalledWith({
                where: { email: validInput.email }
            });
            expect(mockSave).toHaveBeenCalledWith(mockUser);
            expect(result).toEqual(mockUser);
        });

        it("should throw UserInputError when email already exists", async () => {
            const existingUser = Object.assign(new User(), {
                id: 'existing-id',
                ...validInput
            });

            const mockUser = Object.assign(new User(), validInput)
            mockCreate.mockReturnValue(mockUser);
            mockFindOne.mockResolvedValue(existingUser);

            await expect(
                userResolvers.Mutation.createUser({}, { input: validInput })
            ).rejects.toThrow(UserInputError);
            await expect(
                userResolvers.Mutation.createUser({}, { input: validInput })
            ).rejects.toThrow("Email already exists");

            expect(mockSave).not.toHaveBeenCalled();
        });

        it("should throw validation error when firstName is empty", async () => {
            const emptyFirstName = Object.assign(new User(), {
                firstName: "",
                lastName: "Doe",
                email: "john.doe@example.com"
            });
             mockCreate.mockReturnValue(emptyFirstName);
             
             await expect(
                 userResolvers.Mutation.createUser({}, { input: emptyFirstName })
             ).rejects.toThrow(/Validation failed/);
             await expect(
                 userResolvers.Mutation.createUser({}, { input: emptyFirstName })
             ).rejects.toThrow(/First name is required/);
 
             expect(mockFindOne).not.toHaveBeenCalled();
             expect(mockSave).not.toHaveBeenCalled();
         });
        
        it("should throw validation error when lastName is empty", async () => {
            const emptyLastName = Object.assign(new User(), {
                firstName: "John",
                lastName: "",
                email: "john.doe@example.com"
            });

            mockCreate.mockReturnValue(emptyLastName);
            
            await expect(
                userResolvers.Mutation.createUser({}, { input: emptyLastName })
            ).rejects.toThrow(/Validation failed/);
            await expect(
                userResolvers.Mutation.createUser({}, { input: emptyLastName })
            ).rejects.toThrow(/Last name is required/);

            expect(mockFindOne).not.toHaveBeenCalled();
            expect(mockSave).not.toHaveBeenCalled();
        });

        it("should throw validation error when email is empty", async () => {
            const emptyEmail = Object.assign(new User(), {
                firstName: "John",
                lastName: "Doe",
                email: ""
            });

            mockCreate.mockReturnValue(emptyEmail);
            
            await expect(
                userResolvers.Mutation.createUser({}, { input: emptyEmail })
            ).rejects.toThrow(/Validation failed/);
            await expect(
                userResolvers.Mutation.createUser({}, { input: emptyEmail})
            ).rejects.toThrow(/Email is required/);

            expect(mockFindOne).not.toHaveBeenCalled();
            expect(mockSave).not.toHaveBeenCalled();
        });

        it("should throw validation error when email is empty", async () => {
            const invalidEmail = Object.assign(new User(), {
                firstName: "John",
                lastName: "Doe",
                email: "invalid-email"
            });

            mockCreate.mockReturnValue(invalidEmail);
            
            await expect(
                userResolvers.Mutation.createUser({}, { input: invalidEmail })
            ).rejects.toThrow(/Validation failed/);
            await expect(
                userResolvers.Mutation.createUser({}, { input: invalidEmail })
            ).rejects.toThrow(/Email must be valid/);

            expect(mockFindOne).not.toHaveBeenCalled();
            expect(mockSave).not.toHaveBeenCalled();
        });

        it("should throw validation error when firstName exceeds 50 characters", async () => {
            const longFirstName = Object.assign(new User(), {
                firstName: "a".repeat(51),
                lastName: "Doe",
                email: "john.doe@example.com"
            });

            mockCreate.mockReturnValue(longFirstName);

            await expect(
                userResolvers.Mutation.createUser({}, { input: longFirstName })
            ).rejects.toThrow("Validation failed: First name must be between 1 and 50 characters");

            expect(mockSave).not.toHaveBeenCalled();
        });
    })
})