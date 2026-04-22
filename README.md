# Holberton School 2 Airtable

## Description

This Node.js project automates the synchronization of student and cohort data between the Holberton School API and Airtable.

It retrieves all cohorts and students from Holberton, processes their curriculum and status information, then updates or creates the corresponding records in Airtable automatically.

## Objectives

- Connect to the Holberton API using secure authentication.
- Retrieve cohorts and student data, including progress and alumni status.
- Map Holberton student information to Airtable fields.
- Automatically create or update Airtable records.
- Provide a progress bar and error handling for a reliable synchronization process.

## Tech Stack

![Node.js badge](https://img.shields.io/badge/NODE.JS-5fa04e?logo=node.js&logoColor=white&style=for-the-badge)
![JavaScript badge](https://img.shields.io/badge/JAVASCRIPT-f7df1e?logo=javascript&logoColor=black&style=for-the-badge)
![JSON badge](https://img.shields.io/badge/JSON-000000?logo=json&logoColor=white&style=for-the-badge)

## File Description

| **FILE**            | **DESCRIPTION**                                                 |
| :-----------------: | --------------------------------------------------------------- |
| `assets`            | Contains the resources required for the repository.             |
| `src`               | Source code (services, utilities...).                           |
| `package.json`      | Dependencies and scripts configuration.                         |
| `package-lock.json` | Automatically generated file locking exact dependency versions. |
| `.gitignore`        | Specifies files and folders to be ignored by Git.               |
| `README.md`         | The README file you are currently reading 😉.                   |

## Installation & Usage

### Installation

1. Clone this repository:
    - Open your preferred Terminal.
    - Navigate to the directory where you want to clone the repository.
    - Run the following command:

```
git clone https://github.com/fchavonet/full_stack-holberton_2_airtable.git
```

2. Open the cloned repository.

3. Install dependencies:

```
npm install
```

4. Create a `.env` file in the project root with the following variables:

```
# Holberton School Intranet API.
HOLBERTON_API_KEY=your_holberton_api_key
HOLBERTON_API_SECRET=your_holberton_api_secret
HOLBERTON_API_HOST=intranet.hbtn.io

# Airtable API.
AIRTABLE_API_KEY=your_airtable_api_key
AIRTABLE_BASE_ID=your_airtable_base_id
AIRTABLE_TABLE_ID=your_airtable_table_name
```

5. Create a new Airtable Base (or use an existing one).

6. Inside your chosen table, add the following fields with the corresponding types:

| **Field Name**    | **Type**         | **Description**                                                         |
| :---------------- | :--------------- | ----------------------------------------------------------------------- |
| `Imported at`     | Date             | Date of import (auto-filled by the script).                             |
| `Student ID`      | Single line text | Unique ID from Holberton API.                                           |
| `Cohort ID`       | Single line text | Cohort unique ID from Holberton API.                                    |
| `Cohort name`     | Single line text | Cohort formatted name (e.g., C#22).                                     |
| `Active`          | Checkbox         | Indicates if the student is active.                                     |
| `Alumni`          | Checkbox         | Indicates if the student is alumni.                                     |
| `Status`          | Multiple select  | “Foundations”, “Specialization”, “Unknown”, “Deactivated”, “Withdrawn”. |
| `First name`      | Single line text | Student’s first name.                                                   |
| `Last name`       | Single line text | Student’s last name.                                                    |
| `Preferred name`  | Single line text | Student’s preferred name.                                               |
| `Date of birth`   | Date             | Student’s date of birth.                                                |
| `Holberton email` | Email            | School email address.                                                   |
| `Personal email`  | Email            | Personal email address.                                                 |
| `Phone number`    | Phone number     | Student’s contact number.                                               |
| `GitHub username` | Single line text | GitHub username.                                                        |
| `LinkedIn URL`    | URL              | LinkedIn profile link.                                                  |

> Make sure that the field names exactly match the table above, as they are case-sensitive.

### Usage

1. Run the synchronization script:

```
npm run start -- <CAMPUS>
```

> Replace `<CAMPUS>`by the campus shortname (ex: Dijon = DIJ).

2. The script will:
- Fetch all cohorts from Holberton.
- Retrieve each student’s data.
- Compute curriculum progress and alumni status.
- Create or update Airtable records.

3. Progress will be displayed directly in the terminal.

![Screenshot](./assets/images/screenshots/terminal.webp)
![Screenshot](./assets/images/screenshots/airtable.webp)

## What's Next?

- Add tests for API connections.
- Create a dashboard or interface to trigger syncs manually.

## Thanks

- Special thanks to the Holberton School team for providing a robust API.
- Thanks to Airtable for their flexible and developer-friendly API.
- Many thanks to Hugo, my mentor, for his help and guidance throughout this project.  

## Author(s)

**Fabien CHAVONET**
- GitHub: [@fchavonet](https://github.com/fchavonet)
