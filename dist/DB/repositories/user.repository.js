"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = exports.UserRepository = void 0;
const user_model_1 = require("../models/user.model");
const database_repository_1 = require("./database.repository");
class UserRepository extends database_repository_1.DatabaseRepository {
    constructor(model = user_model_1.UserModel) {
        super(model);
    }
    async findByEmail(email) {
        return this.findOne({ email: email.toLowerCase().trim() });
    }
}
exports.UserRepository = UserRepository;
exports.userRepository = new UserRepository();
