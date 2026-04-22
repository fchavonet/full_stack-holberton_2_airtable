/****************************
* HOLBERTON 2 AIRTABLE SYNC *
****************************/

import dotenv from "dotenv";
import cliProgress from "cli-progress";

import {
  getAllCohorts,
  getCohortStudents,
  getStudentDetails,
  getStudentCurriculumStatuses,
  getStudentWithdrawStatus,
  isAlumniFromCurriculums,
} from "./services/client-holberton.js";

import { createRecords } from "./services/client-airtable.js";

dotenv.config();

// Delay helper for async throttling.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Retrieve and analyze student's progress from Holberton API.
async function getStudentProgressInfo(student) {
  try {
    // Skip if no student ID.
    if (!student?.id) {
      return { isAlumni: false, status: ["Unknown"] };
    }

    // Fetch curriculum data.
    const data = await getStudentCurriculumStatuses(student.id);
    const items = data?.items || [];
    const isAlumni = isAlumniFromCurriculums(data);

    // Handle inactive students (withdrawn or dismissed).
    if (!student.active) {
      const withdraw = await getStudentWithdrawStatus(student.id);
      const text = JSON.stringify(withdraw || {}).toLowerCase();

      if (text.includes("withdraw") || text.includes("dismiss")) {
        return { isAlumni, status: ["Withdrawn"] };
      } else {
        return { isAlumni, status: ["Deactivated"] };
      }
    }

    // Detect RNCP phases for active students.
    let hasRncp5 = false;
    let hasRncp6 = false;

    for (const c of items) {
      const name = c.curriculum?.name?.toLowerCase() || "";

      if (name.includes("rncp") && name.includes("5")) {
        hasRncp5 = true;
      }

      if (name.includes("rncp") && name.includes("6")) {
        hasRncp6 = true;
      }
    }

    // Assign student status.
    let status = [];

    if (hasRncp6) {
      status = ["Specialization"];
    } else if (hasRncp5) {
      status = ["Foundations"];
    } else {
      status = ["Unknown"];
    }

    return { isAlumni, status };
  } catch {
    // Return fallback on any error.
    return { isAlumni: false, status: ["Unknown"] };
  }
}

// Format cohort name (e.g. "C#05").
function formatCohortName(cohort) {
  if (!cohort) {
    return "";
  }

  // From full name.
  if (cohort.full_name) {
    const match = cohort.full_name.match(/C#\d+/i);
    if (match) {
      return match[0];
    }
  }

  // From number.
  if (typeof cohort.number === "number" && cohort.number > 0) {
    return `C#${cohort.number}`;
  }

  // From name fallback.
  if (cohort.name) {
    const match = cohort.name.match(/C#\d+/i);
    if (match) {
      return match[0];
    } else {
      return cohort.name;
    }
  }

  return "";
}

// Map Holberton student data 2 Airtable fields.
function mapStudentToAirtableFields(student, cohort, progressInfo) {
  let safeDateOfBirth = undefined;

  // Clean and validate date of birth.
  if (
    student.date_of_birth &&
    typeof student.date_of_birth === "string" &&
    student.date_of_birth.trim() !== "" &&
    !student.date_of_birth.includes("0000")
  ) {
    safeDateOfBirth = student.date_of_birth;
  }

  // Return Airtable-ready record.
  return {
    fields: {
      "Imported at": new Date().toISOString().split("T")[0],
      "Student ID": String(student.id || ""),
      "Cohort ID": String(cohort.id || ""),
      "Cohort name": formatCohortName(cohort),
      "Active": !!student.active,
      "Alumni": !!progressInfo.isAlumni,
      "Status": progressInfo.status,
      "First name": student.first_name || "",
      "Last name": student.last_name || "",
      "Preferred name": student.preferred_name || "",
      "Date of birth": safeDateOfBirth,
      "Holberton email": student.email || "",
      "Personal email": student.personal_email || "",
      "Phone number": student.phone_number || "",
      "GitHub username": student.github_username || "",
      "LinkedIn URL": student.linkedin_url || "",
    },
  };
}

// Main synchronization workflow.
async function run() {
  console.log("\x1b[34m\nStarting Holberton 2 Airtable sync...\n\x1b[0m");

  // Campus filter from CLI: npm run start -- CAMPUS
  const selectedCampus = process.argv[2]?.trim().toUpperCase();

  // Fetch all cohorts.
  const cohorts = await getAllCohorts();
  console.log(`Found ${cohorts.length} cohorts.`);

  // Filter cohorts by campus if provided.
  const filteredCohorts = selectedCampus
    ? cohorts.filter(
      (cohort) =>
        cohort?.school_location?.short_name?.trim().toUpperCase() === selectedCampus
    )
    : cohorts;

  if (selectedCampus) {
    console.log(
      `After campus filter (${selectedCampus}): ${filteredCohorts.length} cohorts.`
    );
  }

  // Deduplicate cohorts by name.
  const uniqueCohorts = [];
  const seen = new Set();

  for (const cohort of filteredCohorts) {
    const name = formatCohortName(cohort);

    if (!seen.has(name)) {
      seen.add(name);
      uniqueCohorts.push(cohort);
    }
  }

  console.log(`After deduplication: ${uniqueCohorts.length} unique cohorts.`);

  for (const cohort of uniqueCohorts) {
    const cohortName = formatCohortName(cohort);

    console.log(`\x1b[33m\nProcessing cohort: ${cohortName}\x1b[0m`);

    const students = await getCohortStudents(cohort.id);

    // Skip cohort if empty.
    if (!students || students.length === 0) {
      console.log(`→ No students found. Skipping ${cohortName}.`);
      continue;
    }

    console.log(`→ ${students.length} students found.`);

    const detailedRecords = [];

    // Initialize progress bar.
    const progressBar = new cliProgress.SingleBar(
      {
        format: `Progress | {bar} | {percentage}% | {value}/{total} students`,
        barCompleteChar: "█",
        barIncompleteChar: "░",
        hideCursor: true,
      },
      cliProgress.Presets.shades_classic
    );

    progressBar.start(students.length, 0);

    // Process each student.
    for (const [index, s] of students.entries()) {
      try {
        const details = await getStudentDetails(s.id);

        if (!details.id) {
          details.id = s.id;
        }

        const progressInfo = await getStudentProgressInfo(details);
        detailedRecords.push(mapStudentToAirtableFields(details, cohort, progressInfo));

        // Update progress bar.
        progressBar.update(index + 1);
        await delay(400);
      } catch (error) {
        console.error(error.message);
      }
    }

    progressBar.stop();

    // Upload processed data to Airtable.
    console.log("\nUploading data to Airtable...");
    await createRecords(detailedRecords);

    // Success message in green.
    console.log(`\n\x1b[32mCohort ${cohortName} synced successfully!\x1b[0m`);

    await delay(1500);
  }

  console.log("\nSynchronization complete!");
}

// Execute script.
run();
