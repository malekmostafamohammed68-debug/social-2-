import { Types } from "mongoose";
import { ReactionModel, ReactionTargetType, ReactionType } from "../models/reaction.model";

export interface IFindReactionFilter {
  userId: string | Types.ObjectId;
  targetType: ReactionTargetType;
  targetId: string | Types.ObjectId;
}

export class ReactionRepository {
  findOne(filter: IFindReactionFilter) {
    return ReactionModel.findOne({
      userId: new Types.ObjectId(filter.userId),
      targetType: filter.targetType,
      targetId: new Types.ObjectId(filter.targetId),
    });
  }

  create(data: {
    userId: string | Types.ObjectId;
    targetType: ReactionTargetType;
    targetId: string | Types.ObjectId;
    type: ReactionType;
  }) {
    return ReactionModel.create({
      userId: new Types.ObjectId(data.userId),
      targetType: data.targetType,
      targetId: new Types.ObjectId(data.targetId),
      type: data.type,
    });
  }

  updateType(id: string | Types.ObjectId, type: ReactionType) {
    return ReactionModel.findByIdAndUpdate(id, { $set: { type } }, { new: true });
  }

  deleteById(id: string | Types.ObjectId) {
    return ReactionModel.findByIdAndDelete(id);
  }

  async getSummary(targetType: ReactionTargetType, targetId: string) {
    const objectId = new Types.ObjectId(targetId);
    const rows = await ReactionModel.aggregate([
      { $match: { targetType, targetId: objectId } },
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]);

    const breakdown: Record<string, number> = {};
    let total = 0;
    for (const row of rows) {
      breakdown[row._id] = row.count;
      total += row.count;
    }
    return { total, breakdown };
  }
}

export const reactionRepository = new ReactionRepository();
