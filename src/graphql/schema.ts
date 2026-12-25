import { GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { PostGqlType, UserGqlType } from "./types/user.type";
import { postMutations, postQueries } from "./resolvers/post.resolver";
import { requireAuth, IGqlContext } from "./context";
import { UserModel } from "../DB/models/user.model";

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    me: {
      type: UserGqlType,
      resolve: async (_parent, _args, ctx: IGqlContext) => {
        const authUser = requireAuth(ctx);
        return UserModel.findById(authUser.userId).lean();
      },
    },
    posts: {
      type: new GraphQLList(PostGqlType),
      resolve: postQueries.posts,
    },
    post: {
      type: PostGqlType,
      args: { id: { type: new GraphQLNonNull(GraphQLID) } },
      resolve: postQueries.post,
    },
  },
});

const RootMutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    createPost: {
      type: PostGqlType,
      args: { content: { type: new GraphQLNonNull(GraphQLString) } },
      resolve: postMutations.createPost,
    },
  },
});

export const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});
