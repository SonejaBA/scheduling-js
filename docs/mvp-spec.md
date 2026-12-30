# Scheduling Matrix Specification

## First iteration

For the first iteration, the main goal is to have a scheduling matrix grid with 30-minute increments as rows and staff names as the columns.

Each row labels the start of a 30-minute slot. The office closes at 6:00 PM, so the final row is 5:30 PM and covers 5:30–6:00 PM. There is no 6:00 PM row.

The main logic of the website will be placing cells on the matrix to calculate how much headcount there is for each station.

Examples of matrix logic are explained after the conventions.

For now, I want to keep the staff names stored in local storage.

There will be 3 main stations, FC, Lab, and Lobby, with three other statuses, Lunch, 1061, and Out. Follow these color conventions:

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

Additionally, make sure that the entire cell is covered with the status color.

FC is a headcount category and cannot be selected directly. The selectable FC assignments are FC1, FC2, FC3, and FC Training. FC1 is the default assignment when selecting FC.

FC1, FC2, FC3, FC Training will count as FC.

Lab, Lab Training will count as Lab.

Lobby, Lobby Training will count as Lobby.

Out, 1061, Lunch will just not count for any station.

## Examples

Staff 1 has a cell marked for 10:00 AM for Lab, Lab headcount for 10:00 AM would increment +1.

Staff 2 has a cell marked for 10:00 AM for Lunch, Lab headcount for 10:00 AM stays the same.

Staff 3 has a cell marked for 10:00 AM for FC 3, FC headcount for 10:00 AM would increment +1.

## Assigning Logic

For assigning status / stations, I want a palette of the main 6 statuses: Lab, FC, Lobby, Lunch, 1061, Out.

When pressing each station, the defaults should be:

- Lab: Lab
- FC: FC1
- Lobby: Lobby
- Lunch, 1061, Out: Does not have sub-statuses

But for Lab, FC, and Lobby, as I hover over the statuses, there should be a drop-down of each sub-status.

- Lab: Lab, Lab Training
- FC: FC1, FC2, FC3, FC Training
- Lobby: Lobby, Lobby Training

When double-clicking a staff cell, start a clear stroke. While the second click is held, dragging across cells should clear each cell the pointer moves over. Additionally, when Ctrl-Z is pressed, the most recently changed cell should be reverted back to the original status it had prior to the change.

Ctrl-Z must undo only one cell at a time, even when the cells were changed during a drag. Each additional Ctrl-Z press should revert one additional cell, in reverse order of modification.

Preserve normal text undo in inputs. Make sure that left-click paint drags and double-click clear drags can go across the columns.

## Date logic

Right by the status palette, there should be a date picker.

Each date will hold a unique matrix grid schedule for each staff member.

Whenever the web app is opened, the date should be focused on the current date. Make it easy to traverse dates by having a calendar picker and move +1 day and move -1 day options.

Schedules are loaded from the `schedule_days` table for the selected date. Editing cells changes the in-memory schedule only. Show a bottom-right **Save changes** button and write the selected date's schedule to Supabase only when the user clicks it. Show an unsaved-changes state only when the current schedule differs from the last loaded or saved schedule; if edits are reverted, saving is disabled again. Disable saving while a save is in progress or when there are no edits, and show an error if loading or saving fails.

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
