"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = exports.UserRole = exports.UserProvider = void 0;
const mongoose_1 = require("mongoose");
var UserProvider;
(function (UserProvider) {
    UserProvider["SYSTEM"] = "system";
    UserProvider["GOOGLE"] = "google";
})(UserProvider || (exports.UserProvider = UserProvider = {}));
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
const userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 30,
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 30,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: function () {
            return this.provider === UserProvider.SYSTEM;
        },
    },
    phone: {
        type: String,
        trim: true,
    },
    provider: {
        type: String,
        enum: Object.values(UserProvider),
        default: UserProvider.SYSTEM,
    },
    role: {
        type: String,
        enum: Object.values(UserRole),
        default: UserRole.USER,
    },
    isConfirmed: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});
exports.UserModel = mongoose_1.models.User || (0, mongoose_1.model)("User", userSchema);
