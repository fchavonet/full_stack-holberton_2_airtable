/*******************
* HOLBERTON CLIENT *
*******************/

import axios from "axios";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const HOLBERTON_API_KEY = process.env.HOLBERTON_API_KEY;
const HOLBERTON_API_SECRET = process.env.HOLBERTON_API_SECRET;
const HOLBERTON_API_HOST = process.env.HOLBERTON_API_HOST;

// Generate API signature for authentication.
function generateSignature({ method, path, params, rawBody, secret }) {
  const keys = Object.keys(params).sort();
  const components = [];

  // Build the string to hash.
  for (const key of keys) {
    components.push(`${key}=${params[key]}&`);
  }

  if (rawBody) {
    components.push(rawBody);
  }

  components.push(method);
  components.push(path);
  components.push(secret);

  const toHash = components.join("");

  // Return SHA1 signature in lowercase.
  return crypto.createHash("sha1").update(toHash).digest("hex").toLowerCase();
}

// Main request handler for Holberton API.
export async function holbertonRequest(method, path, { params = {}, body = null } = {}) {
  const timestamp = Math.floor(Date.now() / 1000);
  params.timestamp = timestamp;
  const rawBody = body ? JSON.stringify(body) : null;

  // Generate the signature for request validation.
  const signature = generateSignature({
    method,
    path,
    params,
    rawBody,
    secret: HOLBERTON_API_SECRET,
  });

  // Set headers for Holberton API.
  const headers = {
    "X-API-KEY": HOLBERTON_API_KEY,
    "X-API-SECRET": HOLBERTON_API_SECRET,
    "Content-Type": "application/json",
    Accept: "application/json",
    cfclearance: "true",
  };

  const url = `https://${HOLBERTON_API_HOST}${path}`;

  try {
    const response = await axios({ method, url, params, headers, data: body });

    return response.data;
  } catch (error) {
    console.error(error.response?.data?.message || error.message);
  }
}


/*******************
* HELPER FUNCTIONS *
*******************/

// Get all cohorts.
export async function getAllCohorts() {
  const path = "/api/v1/cohorts";
  const params = { timestamp: Math.floor(Date.now() / 1000) };
  const data = await holbertonRequest("GET", path, { params });

  return data.items || [];
}

// Get all students of a specific cohort.
export async function getCohortStudents(cohortId) {
  const path = `/api/v1/cohorts/${cohortId}/students`;
  const data = await holbertonRequest("GET", path);

  return data.items || [];
}

// Get detailed information about a student.
export async function getStudentDetails(studentId) {
  const path = `/api/v1/students/${studentId}`;
  const params = { timestamp: Math.floor(Date.now() / 1000) };
  const data = await holbertonRequest("GET", path, { params });

  return data;
}

// Get student's curriculum statuses.
export async function getStudentCurriculumStatuses(studentId) {
  const path = `/api/v1/students/${studentId}/curriculum_statuses`;
  const data = await holbertonRequest("GET", path);

  return data;
}

// Get student's withdrawal or dismissal status.
export async function getStudentWithdrawStatus(studentId) {
  const path = `/api/v1/students/${studentId}/withdraw`;

  try {
    const data = await holbertonRequest("GET", path);

    return data;
  } catch (error) {
    return null;
  }
}


/*******************
* ALUMNI DETECTION *
*******************/

// Determine if a student is Alumni based on their curriculum statuses.
export function isAlumniFromCurriculums(curriculumsData) {
  const items = curriculumsData?.items || [];

  // Return false if no curriculum data is available.
  if (!Array.isArray(items) || items.length === 0) {
    return false;
  }

  // Normalize data: lowercase status and curriculum name for comparison.
  const normalized = items.map((c) => ({
    status: c.status?.toLowerCase() || "",
    name: c.curriculum?.name?.toLowerCase() || "",
  }));

  // Check if there is any active curriculum that is NOT RNCP-related.
  const activeNonRncp = normalized.some(
    (c) => c.status === "in progress" && !c.name.includes("rncp")
  );

  // If none are active (except RNCP), the student is considered Alumni.
  return !activeNonRncp;
}
