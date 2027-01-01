# Scheduling Matrix Specification

## First iteration

For the first iteration, the main goal is to have a scheduling matrix grid with 30-minute increments as rows and staff names as the columns.

Each row labels the start of a 30-minute slot. The office closes at 6:00 PM, so the final row is 5:30 PM and covers 5:30–6:00 PM. There is no 6:00 PM row.

The main logic of the website will be placing cells on the matrix to calculate how much headcount there is for each station.

Examples of matrix logic are explained after the conventions.

Staff records and dated schedules are stored in Supabase. Every staff member has a stable UUID; schedules reference that UUID rather than the displayed name or column position.

There will be 3 main stations, FC, Lab, and Lobby, plus Lunch, 1061, Out, and Project assignments. Follow these color conventions:

| Station / assignment | Internal key | Display name | Fill color |
|---|---|---|---|
| Front Center | front | FC | #EFE5FF |
| FC 1 | front-1 | FC 1 | #FFC7FF |
| FC 2 | front-2 | FC 2 | #FF81C1 |
| FC 3 | front-3 | FC 3 | #FF0381 |
| FC Training | front-training | T-FC | #F4CCCC |
| Lab | lab | Lab | #D9F1ED |
| Lab Training | lab-training | T-Lab | #B6D7A8 |
| Lobby | lobby | Lobby | #6E9816 |
| Lobby Training | lobby-training | T-Lobby | #E2FFC2 |
| Lunch | lunch | Lunch | #0381FF |
| 1061 | 10-61 | 1061 | #CFFFFF |
| Out | out | Out | #F0E0E0 |
| Project | project | Project | #0303ff |

Additionally, make sure that the entire cell is covered with the status color.

FC is a headcount category and cannot be selected directly. The selectable FC assignments are FC1, FC2, FC3, and FC Training. FC1 is the default assignment when selecting FC.

FC1, FC2, FC3, FC Training will count as FC.

Lab, Lab Training will count as Lab.

Lobby, Lobby Training will count as Lobby.

Out, 1061, Lunch, and Project do not count toward FC, Lab, or Lobby headcount.

## Examples

Staff 1 has a cell marked for 10:00 AM for Lab, Lab headcount for 10:00 AM would increment +1.

Staff 2 has a cell marked for 10:00 AM for Lunch, Lab headcount for 10:00 AM stays the same.

Staff 3 has a cell marked for 10:00 AM for FC 3, FC headcount for 10:00 AM would increment +1.

## Assigning Logic

For assigning status / stations, I want a palette of Lab, FC, Lobby, Lunch, 1061, Out, and Project.

When pressing each station, the defaults should be:

- Lab: Lab
- FC: FC1
- Lobby: Lobby
- Lunch, 1061, Out, Project: Does not have sub-statuses

But for Lab, FC, and Lobby, as I hover over the statuses, there should be a drop-down of each sub-status.

- Lab: Lab, Lab Training
- FC: FC1, FC2, FC3, FC Training
- Lobby: Lobby, Lobby Training

When double-clicking a staff cell, start a clear stroke. While the second click is held, dragging across cells should clear each cell the pointer moves over.

Make sure that left-click paint drags and double-click clear drags can go across the columns.

## Date logic

Right by the status palette, there should be a date picker.

Each date will hold a unique matrix grid schedule for each staff member. Use `America/Los_Angeles` as the app's scheduling timezone, including for date boundaries and short-notice warnings.

Whenever the web app is opened, the date should be focused on the current date. Make it easy to traverse dates by having a calendar picker and move +1 day and move -1 day options.

Schedules are loaded from the `schedule_days` table for the selected date. Editing cells changes the in-memory schedule only. Show a bottom-right **Save changes** button and write the selected date's schedule to Supabase only when the user clicks it. Show an unsaved-changes state only when the current schedule differs from the last loaded or saved schedule; if edits are reverted, saving is disabled again. Disable saving while a save is in progress or when there are no edits, and show an error if loading or saving fails.

## Roles and account access

Use Supabase Auth for sign-in. There is no public sign-up flow. Schedulers provision staff accounts and link each account to a staff record by adding a link/chain button on staff members that do not have an account linked. A modal will popup with email and temporary password. Schedulers can manage staff and schedules. Staff can view their own schedule, submit requests, view their own pending and approved requests, and view their own station distribution chart. Staff cannot directly edit the schedule grid bu they are able to view the day schedule for all staff.

Scheduler pages should be designed desktop-first. Staff pages should be designed mobile-first.

## Master schedule templates

Provide a separate Master schedule page for five reusable weekday templates, Monday through Friday. Each template uses the same staff-by-time matrix and assignment palette as a daily schedule.

The daily schedule starts empty. A scheduler must press **Summon master** to copy in the template matching the selected date's weekday. Before applying it, check the requests table for approved requests that match the date. Apply those request adjustments to the summoned in-memory schedule before showing it. Summoning over a date that already has assignments or unsaved edits requires confirmation before replacing the whole day. The summoned result is saved only through the daily **Save changes** action.

Template edits are stored separately from daily schedules. Editing a template does not change dates that were already summoned or saved.

## Staff requests

Staff can submit two request types:

- **Time off:** A request can cover one date or a date range. A single-date request has one or more requested time ranges and a reason. A date-range request has start and end dates and a reason; every covered date marks the staff member's entire schedule column Out when the approved request is applied.
- **Schedule change:** A request is for one date and one desired time range, with a reason. Staff do not select a station. When applied, it replaces that staff member's whole column for that date: clear the existing assignments and assign Lab for the requested time range.

Forms must require answers to all required questions and validate dates and time ranges. A time-off request whose first requested date is within three calendar days of submission shows a short-notice warning. The warning does not prevent submission. Do not show this warning for schedule-change requests.

Schedulers review requests on a separate tab. Requests are pending or approved; there is no denied state. Staff can see their own pending and approved requests. When a staff member submits a request that conflicts with an existing request for the same date, warn them and offer to replace the previous request. If the previous request is approved, notify schedulers that a replacement request is pending. When the replacement is approved, mark the old request Replaced so it no longer affects future summons.

Approved requests are applied when a scheduler summons the matching master template. If the day was already summoned and saved before a request was approved, the scheduler must summon again and confirm replacing the populated day for the request to take effect.

## Quick lunch and quick break

Place a **Quick lunch** control beneath each staff member's schedule column. It is available only when that staff member is scheduled for more than six hours. It assigns a 30-minute Lunch slot as close to the middle of the shift as possible and tries to avoid assigning multiple staff to Lunch in the same slot. This is an explicit scheduler action and may replace the staff member's existing lunch placement.

Place a **Quick break** control beneath each staff member's column. A 1061 cell represents a paid 15-minute break beginning at the start of the 30-minute cell. The whole cell is colored 1061 and replaces the station assignment in that cell.

- More than four and up to six scheduled hours: assign one 1061 break as evenly in between the staff's schedule as possible.
- More than six scheduled hours: assign two 1061 breaks, one before and one after Lunch, placed as evenly as possible around it.

If a two-break assignment is requested and the staff member has no Lunch slot, prompt the scheduler to add Lunch first. Quick break avoids cells already assigned Lunch, Out, or 1061.

## Allocation charts and scheduled-hour totals

Schedulers have an allocation dashboard showing a station distribution chart for every staff member. Staff can see their own chart. Distribution is based on all saved daily schedules for that staff member from the first day recorded through the most recently completed schedule day. Future schedules do not count until their date has passed.

Aggregate scheduled hours by category: FC includes all FC assignments and training; Lab and Lobby each include their training assignments. Project and Out are separate categories. Exclude Lunch, 1061, and blank cells. Display each category as its share of the staff member's included scheduled hours.

Keep lifetime totals on the staff record for Lab, FC, Lobby, Out, and Project so charts do not need to download and aggregate every schedule in the browser. Once a schedule date has passed, add that date's scheduled hours to the staff totals. If a past schedule is edited, replace that date's previous contribution with the recalculated contribution so hours are not double-counted. Totals represent scheduled hours from the matrix, not clocked hours.

## Staff deletion

Require a confirmation before deleting a staff member.

## Supabase table schema ideas

These are implementation-oriented schema ideas, not a requirement to use these exact SQL types or names. Use foreign keys, constraints, indexes, and Row Level Security policies to enforce the role and ownership rules above. Store timestamps in UTC and schedule dates/times in the workplace timezone.

### `staff`

One row per staff member. Keep the stable staff UUID even if the displayed name changes.

| Column | Suggested type | Purpose |
|---|---|---|
| `id` | `uuid` primary key | Stable staff identifier |
| `display_name` | `text` not null | Name shown in the matrix |
| `sort_order` | `integer` not null | Matrix column order |
| `is_active` | `boolean` not null default true | Retain identity/history when no longer active |
| `lab_hours` | `numeric` not null default 0 | Completed scheduled Lab hours |
| `fc_hours` | `numeric` not null default 0 | Completed scheduled FC hours |
| `lobby_hours` | `numeric` not null default 0 | Completed scheduled Lobby hours |
| `out_hours` | `numeric` not null default 0 | Completed scheduled Out hours |
| `project_hours` | `numeric` not null default 0 | Completed scheduled Project hours |
| `created_at` | `timestamptz` not null | Record creation time |

### `user_profiles`

One row per authenticated user. `user_id` references `auth.users.id`; `staff_id` is populated for staff accounts and null for scheduler accounts. Restrict `role` to `scheduler` or `staff`. Enforce that a staff UUID is linked to at most one profile.

| Column | Suggested type | Purpose |
|---|---|---|
| `user_id` | `uuid` primary key | Supabase Auth identity |
| `role` | `text` not null | `scheduler` or `staff` |
| `staff_id` | `uuid` nullable foreign key to `staff.id` | Staff identity for staff logins |
| `created_at` | `timestamptz` not null | Record creation time |

### `schedule_days`

One saved daily schedule per date. Store assignments by stable `staff_id` and 30-minute slot start, with assignment keys from the palette. The table should support loading and saving the complete matrix for one date.

| Column | Suggested type | Purpose |
|---|---|---|
| `schedule_date` | `date` primary key | Scheduled local date |
| `assignments` | `jsonb` not null | Staff UUID and slot-to-assignment mapping |
| `updated_at` | `timestamptz` not null | Last save time |
| `updated_by` | `uuid` foreign key to `user_profiles.user_id` | Scheduler who last saved it |
| `hours_counted_at` | `timestamptz` nullable | When this completed date was included in staff lifetime totals |

### `master_schedule_days`

One reusable template per weekday. Restrict `weekday` to Monday through Friday and make it unique.

| Column | Suggested type | Purpose |
|---|---|---|
| `weekday` | `smallint` primary key | ISO weekday number, Monday 1 through Friday 5 |
| `assignments` | `jsonb` not null | Staff UUID and slot-to-assignment mapping |
| `updated_at` | `timestamptz` not null | Last template save time |
| `updated_by` | `uuid` foreign key to `user_profiles.user_id` | Scheduler who last saved it |

### `staff_requests`

One row per request. Keep `is_approved` for the master-summon lookup, with `status` constrained to `pending`, `approved`, or `replaced`. A summon applies only requests where `is_approved` is true and `status` is `approved`. Store a same-day request with matching start and end dates. Time-off date-range requests use `start_date` and `end_date` and have no time-range child rows.

| Column | Suggested type | Purpose |
|---|---|---|
| `id` | `uuid` primary key | Request identifier |
| `staff_id` | `uuid` not null foreign key to `staff.id` | Request owner |
| `is_time_off` | `boolean` not null | Time-off versus schedule-change request |
| `start_date` | `date` not null | Single requested date or first day of range |
| `end_date` | `date` not null | Same as start for single-day requests |
| `reason` | `text` not null | Staff-provided reason |
| `is_approved` | `boolean` not null default false | Whether summon should apply it |
| `status` | `text` not null default `pending` | `pending`, `approved`, or `replaced` |
| `replaces_request_id` | `uuid` nullable foreign key to `staff_requests.id` | Previous conflicting request, if any |
| `created_at` | `timestamptz` not null | Submission time for short-notice calculation |
| `reviewed_at` | `timestamptz` nullable | Approval time |
| `reviewed_by` | `uuid` nullable foreign key to `user_profiles.user_id` | Scheduler who approved it |

### `request_time_ranges`

One row per requested time range. This supports multiple ranges on a single-day time-off request without creating separate requests. A schedule-change request has one range. Add a check that the end is later than the start.

| Column | Suggested type | Purpose |
|---|---|---|
| `id` | `uuid` primary key | Range identifier |
| `request_id` | `uuid` not null foreign key to `staff_requests.id` | Parent request |
| `range_order` | `smallint` not null | Order shown in the form |
| `start_time` | `time` not null | Inclusive range start |
| `end_time` | `time` not null | Exclusive range end |

Keep staff lifetime totals consistent when completed schedule days are first counted and when a past schedule is edited. Use `schedule_days.hours_counted_at` to track whether a date has been included. A scheduled backend task can count a saved date after it has passed in `America/Los_Angeles`; recalculate a day's contribution idempotently so saving it more than once cannot double-count hours.

## Digest logic

On each day, there should be a button that will make the schedule easy to digest and will follow the said format based on staff who have station cells in their column.

The digest should show the first scheduled start, last scheduled end, and a chronological list of assignment blocks with exact start and end times.

Combine consecutive slots with the same assignment. A blank slot or an assignment change splits the block.

Break and status assignments override station assignments when they occupy the same time slot. The digest should include those assignments and split the surrounding station blocks accordingly.

### Staff 1

Stations:

Lab: 8:00 AM - 12:00 PM

FC 2: 12:30 PM - 4:30 PM

Breaks:

Lunch: 12:00 PM

1061: 10:00 AM, 3:00 PM

Out: 9:00 AM - 10:00 AM

### Staff 2

Lab: 8:00 AM - 12:30 PM

Lobby: 1:00 PM - 4:30 PM

Breaks:

Lunch: 12:30 PM

1061: 10:00 AM, 3:00 PM

## Viewing Logic

On large viewports, all time slots and the staff list should be visible on one screen without vertical or horizontal scrolling.

If there are many staff members, staff columns may be narrowed and staff names may be truncated. When hovering over a staff header, show the complete staff name.

On small viewports, allow responsive vertical or horizontal scrolling when necessary.

When a station name is too long for the narrowed matrix, omit the text and keep the color. When hovered over, make sure to show the station.

When hovering over a specific cell, lightly highlight the row and the column itself, in addition to highlighting the column header (staff name) and the row (30-minute increment).

## Headcount logic

Make sure that as each headcount increases on each station, the cell color of the headcount changes too.

A headcount of 0 should use a light red cell color. As the headcount increases above 0, the color should progress from light green to dark green.

Make sure the headcount value remains readable against every background color.

## Staff list logic

I want to be able to mass add staff, delete staff, and also rearrange their ordering.

Each staff member has a pencil button to edit their displayed name. Renaming preserves their unique identifier and position in the staff list, and updates their name on the schedule grid.

Each staff member must have a stable unique identifier. Schedules must reference the identifier rather than the staff member's name or column position.

Depending on the ordering of the staff list, the matrix columns should use the same ordering.

For example, the list is:

- Staff 2
- Staff 3
- Staff 7

On the matrix columns, Staff 2 goes first, then Staff 3, then Staff 7.

Each adjustment to the staff list by reordering keeps the assigned cells attached to the correct staff member.

## Overall UI decisions

Make sure that all text is readable even when the background of a text changes. For example, on the headcount logic, make sure that even with the changes in the cell color, the headcount is still easily visible.
