import { GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";

export const UserGqlType: GraphQLObjectType = new GraphQLObjectType({
  name: "User",
  fields: () => ({
    _id: { type: new GraphQLNonNull(GraphQLID) },
    firstName: { type: GraphQLString },
    lastName: { type: GraphQLString },
    email: { type: GraphQLString },
    posts: {
      type: new GraphQLList(PostGqlType),
      resolve: async (parent, _args, _ctx) => {
        const { PostModel } = await import("../../DB/models/post.model.js");
        return PostModel.find({ author: parent._id, isDeleted: { $ne: true } }).lean();
      },
    },
  }),
});

export const PostGqlType: GraphQLObjectType = new GraphQLObjectType({
  name: "Post",
  fields: () => ({
    _id: { type: new GraphQLNonNull(GraphQLID) },
    content: { type: new GraphQLNonNull(GraphQLString) },
    authorId: {
      type: GraphQLID,
      resolve: (parent) => String(parent.author?._id ?? parent.author),
    },
    author: {
      type: UserGqlType,
      resolve: async (parent) => {
        if (parent.author && typeof parent.author === "object" && parent.author.email) {
          return parent.author;
        }
        const { UserModel } = await import("../../DB/models/user.model.js");
        return UserModel.findById(parent.author).lean();
      },
    },
    createdAt: { type: GraphQLString },
  }),
});
