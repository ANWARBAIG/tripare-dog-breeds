export type JsonObject = Record<string, unknown>;

export type ApiResource = {
  id: string;
  type: string;
  attributes: JsonObject;
  relationships?: JsonObject;
};

export type ApiListResponse = {
  data: ApiResource[];
  meta?: JsonObject;
};

export type ApiItemResponse = {
  data: ApiResource;
};
