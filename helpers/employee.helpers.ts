import { randomBytes } from "node:crypto";

export interface EmployeeData {
  firstName: string;
  middleName: string;
  lastName: string;
  employeeId: string;
}

/** Generate local, isolated data so tests do not depend on a third-party API. */
export function createEmployeeData(): EmployeeData {
  const suffix = randomBytes(4).toString("hex").toUpperCase();

  return {
    firstName: `Pim${suffix}`,
    middleName: `Mid${suffix}`,
    lastName: `Test${suffix}`,
    employeeId: suffix,
  };
}
