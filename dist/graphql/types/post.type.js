"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostGqlType = exports.UserGqlType = void 0;
const graphql_1 = require("graphql");
exports.UserGqlType = new graphql_1.GraphQLObjectType({
    name: "User",
    fields: () => ({
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        firstName: { type: graphql_1.GraphQLString },
        lastName: { type: graphql_1.GraphQLString },
        email: { type: graphql_1.GraphQLString },
        posts: {
            type: new graphql_1.GraphQLList(exports.PostGqlType),
            resolve: async (parent, _args, _ctx) => {
                const { PostModel } = await import("../../DB/models/post.model.js");
                return PostModel.find({ author: parent._id, isDeleted: { $ne: true } }).lean();
            },
        },
    }),
});
exports.PostGqlType = new graphql_1.GraphQLObjectType({
    name: "Post",
    fields: () => ({
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        content: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        authorId: {
            type: graphql_1.GraphQLID,
            resolve: (parent) => String(parent.author?._id ?? parent.author),
        },
        author: {
            type: exports.UserGqlType,
            resolve: async (parent) => {
                if (parent.author && typeof parent.author === "object" && parent.author.email) {
                    return parent.author;
                }
                const { UserModel } = await import("../../DB/models/user.model.js");
                return UserModel.findById(parent.author).lean();
            },
        },
        createdAt: { type: graphql_1.GraphQLString },
    }),
});
