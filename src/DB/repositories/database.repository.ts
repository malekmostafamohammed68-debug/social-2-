import {
  HydratedDocument,
  Model,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  UpdateQuery,
} from "mongoose";

export class DatabaseRepository<TDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

  async create(data: Partial<TDocument>): Promise<HydratedDocument<TDocument>> {
    return this.model.create(data);
  }

  async findOne(
    filter: QueryFilter<TDocument>,
    projection?: ProjectionType<TDocument>,
    options?: QueryOptions<TDocument>
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findOne(filter, projection, options);
  }

  async findById(
    id: string,
    projection?: ProjectionType<TDocument>,
    options?: QueryOptions<TDocument>
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findById(id, projection, options);
  }

  async findLean(
    filter: QueryFilter<TDocument>,
    projection?: ProjectionType<TDocument>
  ) {
    return this.model.find(filter, projection).lean();
  }

async updateOne(
  filter: QueryFilter<TDocument>,
  update: UpdateQuery<TDocument>,
  options?: Record<string, unknown>
) {
  return this.model.updateOne(filter, update, options as never);
}


  async findOneAndUpdate(
    filter: QueryFilter<TDocument>,
    update: UpdateQuery<TDocument>,
    options: QueryOptions<TDocument> = { new: true }
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findOneAndUpdate(filter, update, options);
  }

  async deleteOne(filter: QueryFilter<TDocument>) {
    return this.model.deleteOne(filter);
  }

  async findOneAndDelete(
    filter: QueryFilter<TDocument>
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findOneAndDelete(filter);
  }
}
