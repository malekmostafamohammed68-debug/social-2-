export interface ICreateCommentDto {
  content: string;
  parentId?: string | null;
}

export interface IUpdateCommentDto {
  content: string;
}

export interface IPostCommentsParamDto {
  postId: string;
}

export interface ICommentIdParamDto {
  id: string;
}












