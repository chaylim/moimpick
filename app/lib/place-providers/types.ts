export type NormalizedPlace = {
  name: string;
  address: string;
  lat: number;
  lng: number;
  provider: string;
  placeId: string;
  category: string;
  url: string;
};

export type PlaceSearchProvider = {
  id: string;
  search(query: string): Promise<NormalizedPlace[]>;
};
