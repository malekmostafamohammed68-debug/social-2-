"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const graphql_1 = require("graphql");
const user_type_1 = require("./types/user.type");
const post_resolver_1 = require("./resolvers/post.resolver");
const context_1 = require("./context");
const user_model_1 = require("../DB/models/user.model");
const RootQuery = new graphql_1.GraphQLObjectType({
    name: "Query",
    fields: {
        me: {
            type: user_type_1.UserGqlType,
            resolve: async (_parent, _args, ctx) => {
                const authUser = (0, context_1.requireAuth)(ctx);
                return user_model_1.UserModel.findById(authUser.userId).lean();
            },
        },
        posts: {
            type: new graphql_1.GraphQLList(user_type_1.PostGqlType),
            resolve: post_resolver_1.postQueries.posts,
        },
        post: {
            type: user_type_1.PostGqlType,
            args: { id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) } },
            resolve: post_resolver_1.postQueries.post,
        },
    },
});
const RootMutation = new graphql_1.GraphQLObjectType({
    name: "Mutation",
    fields: {
        createPost: {
            type: user_type_1.PostGqlType,
            args: { content: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) } },
            resolve: post_resolver_1.postMutations.createPost,
        },
    },
});
exports.schema = new graphql_1.GraphQLSchema({
    query: RootQuery,
    mutation: RootMutation,
});
