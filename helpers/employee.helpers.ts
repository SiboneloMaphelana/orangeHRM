import { expect, type APIRequestContext } from "@playwright/test";

interface RandomUserApiResponse {
  results?: Array<{
    name?: {
      first?: string;
      last?: string;
    };
  }>;
}


export async function getRandomEmployeeData(request: APIRequestContext) {
  const response = await request.get(
    "https://randomuser.me/api/?inc=name&nat=us&results=1",
    { timeout: 10_000 },
  );
  expect(
    response.ok(),
    "Random User API request should succeed",
  ).toBeTruthy();

  const data = (await response.json()) as RandomUserApiResponse;
  const firstPerson = data.results?.[0]?.name;
  if (
    typeof firstPerson?.first !== "string" ||
    typeof firstPerson.last !== "string"
  ) {
    throw new Error(
      "Random User API response did not contain the required names.",
    );
  }

  return {
    firstName: firstPerson.first,
    lastName: firstPerson.last,
  };
}

export function generateRandomEmployeeNumber(): string {
  const characters = "0123456789abcdefghijklmnopqrstuvwxyz";
  return Array.from({ length: 4 }, () =>
    characters.charAt(Math.floor(Math.random() * characters.length)),
  ).join("");
}
