import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { IsEmail, IsNotEmpty, IsString, Length } from "class-validator";

@Entity()
export class User {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    @IsNotEmpty({ message: "First name is required" })
    @IsString({ message: "First name must be a letters only" })
    @Length(1, 50, { message: "First name must be between 1 and 50 characters" })
    firstName!: string;

    @Column()
    @IsNotEmpty({ message: "Last name is required" })
    @IsString({ message: "First name must be a letters only" })
    @Length(1, 50, { message: "First name must be between 1 and 50 characters" })
    lastName!: string;

    @Column({ unique: true })
    @IsNotEmpty({ message: "Email is required" })
    @IsEmail({}, { message: "Email must be valid" })
    email!: string;
}