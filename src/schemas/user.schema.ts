import { gql } from "apollo-server";


export const userTypeDefs = gql`
    """
    Shape of user so graphql knows which fields to return
    Should match db entity
    """
    type User {
     id: ID!
     firstName: String!, 
     lastName: String!
    }

    """ 
    Data required to create a User
    """
    input CreateUserInput {
     firstName: String!
     lastName: String!
     email: String!
    }

    """
    Takes CreateUserInput and returns User
    """
    extend type Mutation {
    createUser(input: CreateUserInput!): User!
    }

    
`