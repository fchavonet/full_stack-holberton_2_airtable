/******************
* AIRTABLE CLIENT *
******************/

import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const AIRTABLE_TABLE_NAME = process.env.AIRTABLE_TABLE_NAME;

const AIRTABLE_BASE_URL = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(AIRTABLE_TABLE_NAME)}`;

// Define Airtable API headers.
const headers = {
  Authorization: `Bearer ${AIRTABLE_API_KEY}`,
  "Content-Type": "application/json",
};

// Find a record by Student ID
async function findRecordByStudentId(studentId) {
  try {
    const filterFormula = `({Student ID} = '${studentId}')`;
    const url = `${AIRTABLE_BASE_URL}?filterByFormula=${encodeURIComponent(filterFormula)}`;
    const res = await axios.get(url, { headers });
    const records = res.data.records;

    return records.length > 0 ? records[0] : null;
  } catch (error) {
    console.error(error.message);

    return null;
  }
}

// Add or update a record.
async function upsertRecord(record) {
  const studentId = record.fields["Student ID"];

  // Stop if no Student ID.
  if (!studentId) {
    return;
  }

  // Check if record already exists.
  try {
    const existing = await findRecordByStudentId(studentId);

    // Update existing record.
    if (existing) {
      const updateUrl = `${AIRTABLE_BASE_URL}/${existing.id}`;

      // Send PATCH request.
      await axios.patch(updateUrl, { fields: record.fields }, { headers });
    } else {
      // Create new record.
      await axios.post(AIRTABLE_BASE_URL, { records: [record] }, { headers });
    }
  } catch (error) {
    console.error(error.response?.data?.message || error.message);
  }
}

// Create or update multiple records in batches.
export async function createRecords(records) {
  const batchSize = 5;

  for (let i = 0; i < records.length; i += batchSize) {
    const chunk = records.slice(i, i + batchSize);

    // Process a batch of records.
    await Promise.all(chunk.map((r) => upsertRecord(r)));

    // Wait before next batch.
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  console.log("Airtable sync complete for current batch.");
}
