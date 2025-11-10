// import { DataSource  } from "../db/data-source"; // db connection
import { DataSource } from "typeorm";
import { User } from "../entities/User"; // user entity
import { validate } from "class-validator"; // validation
import { UserInputError } from "apollo-server-errors"; // error msg

export const createUserResolvers = (dataSource: DataSource) => ({
    Mutation: {
        createUser: async (
            _: unknown, 
            { input }: { input: { firstName: string; lastName: string; email: string } }
        ) => {
            const userRepository = dataSource.getRepository(User);
            
            const user = userRepository.create(input);

            // validate user data 
            const errors = await validate(user);
            if (errors.length > 0) {
                const errorMessages = errors
                .map(error => Object.values(error.constraints || {}))
                .flat()
                .join(", ");
                throw new Error(`Validation failed: ${errorMessages}`);
            }

            // check for duplicate email
            const existingUser = await userRepository.findOne({ where: { email: input.email } });
            if (existingUser) {
                throw new UserInputError("Email already exists");
            }

            // save and return 
            const savedUser = await userRepository.save(user);
            return savedUser;
        },
    },
});