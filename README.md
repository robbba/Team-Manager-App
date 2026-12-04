# ATLAS — Adaptive Timeline, Load & Allocation System

## Workwheel prototype

The optional Workwheel can be enabled from **Application settings**. It is designed for section planning such as JDLOC, and its data is included in the main planner JSON. Create multiple section wheels, add recurring meetings or deadlines, and use the upcoming panel to review future items.

Workwheel changes use the planner's debounced autosave when automatic saving is enabled and a writable planner file is connected; browser recovery remains available as a fallback. Use **Workwheel → Data file** to import or export a separate JSON file for optional backup or transfer. The feature is fully offline and does not use external services or assets. The current prototype supports none, daily, weekly, and monthly recurrence; weekly activities use the weekday of their start date.

The active application is the standalone [`index.html`](index.html). For the smoothest portable workflow in Edge, keep `index.html`, any `assets/` files, and your planner JSON file together in one folder and open the app from a simple local static server such as `http://localhost:8080`.

## Planner files

Team Manager loads planner data from a local JSON file. If no active file is configured, the app requires selecting a planner JSON file before normal use.

Browser storage provides automatic crash and reload recovery, but it is not a replacement for saving the JSON file. The JSON file contains personnel, activities, assignments, statuses, holidays, settings, courses, requirements, Workwheel data, and grid preferences. Workwheel changes use the planner's debounced autosave when automatic saving is enabled and a writable planner file is connected; browser recovery remains available as a fallback. Store portable folders in the approved secure location for your environment.

## Portable Edge workflow

Recommended folder layout:

```text
portable-team-manager/
├── index.html
├── your-planner.json
└── assets/   (if present in your build)
```

Recommended startup:

- Serve the folder locally for reliable browser file and fetch behavior in Edge.
- `python -m http.server 8080`
- `py -m http.server 8080`
- Then open `http://localhost:8080`

Opening `index.html` directly with `file://` may block or inconsistently allow file workflows, depending on browser policy. If the selected JSON file is missing, unreadable, or invalid, Team Manager shows a clear message so you can choose a valid file.

Startup behavior:
- Team Manager shows a required **Choose your data file** step at startup. **Choose JSON file** is the only startup action, so users select the intended planner file directly rather than starting from stale recovered browser data.
- **Create blank planner** is available under **Application settings → Data & Backup**, not on the startup screen.

Older planner files may store daily codes as `statusTypes`, `absenceCodes`, or legacy activity types; ATLAS migrates these definitions into the current daily-status list when opening the planner. If entries were already removed and the file was saved after their definitions disappeared, restore an earlier planner JSON or backup to recover them.

The **Enable Duty Planner** option in Application settings hides its navigation and page without deleting its types or assignments, so it can be enabled again later.

The startup chooser offers **Choose JSON file** only. **Application settings → Data & Backup** provides **Open another planner**, **Import selected data**, **Create new planner**, **Create blank planner**, and **Save current planner as**. Opening another planner replaces the active data; the Boss View-only selective import flow merges personnel and activities instead. Selective work assignments are added only on dates where the matched employee has no existing work, status, rotation, or unavailable marker.

**Create new planner** starts from the active planner and lets you select which data sections to copy. By default it copies personnel/organisation and planning configuration (codes, shifts, categories and settings), while starting with an empty activity and date plan. Enter any file name; `.json` is added automatically, and a blank name defaults to the next calendar year (for example `2027.json`). It creates a separate file; the active planner file is not overwritten. Nothing in the active planner changes until a new file is successfully created; cancelling either the file picker or an existing-file confirmation leaves the current planner unchanged. Select the planner file you want from the startup chooser each time you open the app. **Save current planner as** creates a writable copy. In browsers without direct access to the selected JSON handle, saving downloads a JSON copy; choose that file from the startup screen when opening the app again. When the browser has native file access to the selected folder, Team Manager can also write silent weekly backups into a `backups/` subfolder.

When a shared JSON file is open, the planner checks for external changes every 30 seconds. A viewing-only session stays clean and reloads colleague updates without writing to the shared file. If the session has local edits when the shared file changes, those edits are merged against the last loaded version; review the merged planner before using **Save Changes**. Avoid using stale downloaded copies as the shared source file.

Team Manager checks for external changes and keeps a visible sync status:
- **Updated** (green)
- **Syncing…** (amber)
- **Out of sync** (red)

Auto-update runs every 30 seconds by default, and **Sync Now** is available next to **Save** for manual sync.

If no JSON file is attached yet, **Save** opens a file-save dialog so a newly created blank planner can be saved to a file. Save writes to the active file; **Save current planner as** creates a separate copy.

## Work time codes

Work Time Codes can count assigned dates as **Days** or as **Hours**. Hour codes use either a fixed amount per assigned date or an administrative time interval entered on the assignment. Legacy codes with the `VAKT` or `ATF` abbreviation migrate to a fixed 24 hours; other legacy hour codes use entered time.

Administrative compensation is independent of the physical shift. For example, an ATF assignment can report `ATF (24h)` while its physical shift remains `Night (1930-0730)`. No overtime-rate calculation is performed.

**Additional Work / Overtime (OT)** is recorded independently on an employee date. It can coexist with a status or activity, is added to timed hours in Workload and Summary, and does not change absence or availability. The app records hours and an optional note; it does not calculate overtime rates or pay.

## Schedule behavior

Planned assignments remain visible with diagonal hatching, but only Confirmed activities count in Workload, Summary, availability, and reports. Day and Night use lighter and darker shades of the assigned Work Time Code color.

The Schedule includes separate **Activities** and **Meetings** views. Meetings use an independent month calendar and selected-day agenda and are stored separately from activity date ranges. Each meeting can independently show or hide its dots in personnel cells; an Application setting can also hide all meeting dots, and the meeting lookahead window is configurable there. Meeting types start with Meeting, Briefing, Orientation, and Other; type management is available in Boss View. Recurring meetings are edited as whole series in this version. The optional Workwheel remains separate; Schedule meetings can be imported into the selected wheel from its **Schedule meetings** library, with repeat imports updating the linked copy.

**Work Schedule History** in the sidebar stores up to 20 revisions per activity when **Print / Save PDF** opens a print window. It compares the current schedule with the latest print-request snapshot, including assignments, shifts, daily deviations, activity details, participants, and the report's weekly inactive-personnel option. Older snapshots can be inspected and reprinted; reprinting an archived revision does not change the latest comparison baseline. “Print requested” means the browser print dialog was opened—the app cannot verify whether a PDF was saved or emailed. Revision snapshots are stored in the planner JSON and browser recovery, not as PDF files.

The Activities view has a **Recent changes** button that expands the five latest planner changes and a **View full audit** button for the separate **Change Log** page. Entries mark additions (+), removals (−), and edits (↔); clickable entries jump to and highlight the related schedule cell when available. The audit covers employee cell updates (daily status, activity/work-code assignment, overtime, notes and unavailability), activity creation/deletion, participant additions/removals, and key detail edits. It is stored in the planner JSON, retains the latest 1,000 entries, and can be searched/filtered. Individual operator identity is not recorded. Clearing the log requires Boss View.

Employee cells can be marked unavailable for a full date using the compact **Unavailable** status button, with an optional reason. Existing activity assignments are retained and flagged if a date is marked unavailable; assigning work on such a date asks for explicit confirmation. Per-person work-time assignments also have an independent Planned/Confirmed lifecycle: planned work is visible with hatching but is excluded from confirmed workload calculations. For dashboard availability, a full-day absence/out-of-office status takes precedence over overlapping activity work; timed activity assignments remain available in the schedule but are not counted as a second absence.

The red planning deadline is a billable work-time lock, enabled by default. In Schedule settings, an authorized Boss can turn the restriction off for the planner. When enabled, employee cells with billable Work Codes on or before the red-line date require Boss View to add, change, or remove. Activity details and date ranges remain editable. Normal Working Hours without a billing Work Code, plus absence/unavailable assignments, remain editable. Dates after the red line are still open for planning. Setting the horizon to 0 also disables the lock.

Personnel receive an automatic employee order number when added. The number can be edited from Personnel, and lower numbers appear first within each hierarchy group. Whole departments and named sub-teams can be moved up or down from Personnel → Department order and Sub-team order. Schedule follows that hierarchy, while direct department employees remain above the named sub-teams.
Each planner represents one organisation. Set its name in **Personnel → Organisation name**; the name is shared by all personnel and is separate from the application/header name. When opening older planner data, the app adopts its saved default organisation, or otherwise the first existing employee organisation, and applies it to everyone while retaining departments, sections, processes, teams, and schedule history. Changing the master name updates all personnel. Use **Save & Add Another** to retain hierarchy fields while entering several people. Hierarchy order is configurable in Organisation Structure, including unassigned departments, sections, processes, and teams.

Dragging across dates creates a visible selection. **Remove from [activity]** removes only that activity from the selected dates; daily statuses and other activities remain. **Clear all selected cells** is the separate action for clearing everything in the selection. Both actions participate in Undo and browser recovery.

Employees can be marked **Temporarily inactive** in the employee editor without deleting their records, assignments, or history. They remain visible in Personnel under a collapsed **Inactive personnel** section at the bottom. In Schedule, the employee picker lets each workstation choose whether inactive personnel are greyed out or hidden; this is a local view preference and does not remove employment data.

## Duty Planner

Duty planning is separate from Shift Rotation and the Workwheel. Configure duty types in Boss View with type-specific eligible personnel, a default interval, weekday and non-working-day workload credits, and an option to show the type in the main Schedule. The Duty Planner displays one selected type at a time; each type can have one assignee per date. Drag across dates in a personnel row to assign multiple dates together.

Assignments have **Planned** and **Confirmed** states. Confirmation is manual; only Confirmed duties contribute to workload. Weekday workload credit is `max(0, configured weekday credit − core hours)`, while non-working days use the full configured non-working credit. Duty intervals can cross midnight but cannot exceed 24 hours. Conflicts with scheduled activity work or another duty are warned about but may be kept; meetings do not trigger conflict warnings. The planning deadline locks duty changes on or before the deadline unless Boss View is unlocked.

Duty assignments remain independent of Shift Rotation data. The main Schedule marker is controlled per duty type and includes the assignment status and interval in its tooltip.

The Schedule toolbar includes a **Show** selector for departments and sections. Each browser stores its own selection locally, so users can choose their own scope without changing another workstation's view. The selection limits visible personnel and activity rows. Department views include department-targeted activities and activities targeted to sections within that department; section views show activities explicitly targeted to that section. Choose **Show: All** to restore the complete schedule, including global activities.

Activities can optionally be targeted to one or more Departments and Sections. Activities created while a department or section is selected inherit that scope. An activity with no targets is global and appears in **Show: All**; scoped views show only activities targeted to the selected scope.
Activities can target multiple Departments, Sections, and Processes. Values within a category use OR matching, and selected categories combine with AND matching. The participant list filters to matching personnel while keeping previously selected out-of-scope people visible. An activity with no targets is global and appears in **Show: All**.

The Activities header contains separate report buttons for **Team Work Schedule** and **Activity Schedule**. Team Work Schedule opens with all activities overlapping the selected period included; individual activities can be unchecked before previewing or printing. The print output is landscape A4 and splits the chosen date range into two-week pages, showing only personnel with scheduled assignments in each fortnight.
Activity work schedules use a compact landscape A4 fortnight layout with employee/role at left and fourteen day columns under two ISO-week headers; each person’s code and physical shift are shown per day. Activity type colors can be standardized from Settings. The Activity Schedule print groups ISO weeks, omits weeks without assigned personnel, and places larger week labels at the left of each week group. Turnaround assignments can record a physical shift interval per date; Work Code compensation remains separate.

**Important Dates** are one-off calendar highlights managed separately from global Holidays and Non-working Days and from Meetings. Administrators can target one or more hierarchy units from Schedule settings; only personnel in those units see the colored date highlight. Important Dates do not change availability, workload, or workday calculations.

In Grid View, use **Import .ics holidays** in the Holidays section. Standard all-day `VEVENT` entries are shown for review before import. Only events in the active planner year are offered.

## Grid tools

- Activity filters include All, Planned only, Confirmed only, and Cancelled only. Specific filters reveal a matching activity; this can be disabled under Settings → Grid behavior.
- Activity titles jump to their timeline bars. Past activities can be expanded and are shown before current activities when expanded.
- Drag across employee dates to edit a range. New activities assign selected participants to Normal Working Hours by default. Activity abbreviations support up to six characters; narrow employee cells use a four-character display fallback.
- Right-click an employee/date cell to edit status, activity assignment, overtime, or a per-cell note. Notes are saved with the planner and appear in cell hover text.
- Drag across dates in the Holidays section to create a holiday period.

## Special days and work checks

Settings → Manage Special Days supports recurring dates in `DD-MM` format, such as `04-07`, and one-off dates. Each entry can be edited, colored, and marked as non-working. Special days highlight the date headers, activity grid, employee cells, and a compact Special days row in the Holidays section. Their visual highlighting can be hidden without removing their capacity effect.

Settings → Work schedule checks allows a boss password to be configured. After unlocking the local boss view, activity cells can be marked as checked against an external time system. Checked cells show a gray overlay and green checkmark only while the boss view is unlocked. The password gates the local UI; it does not encrypt the planner JSON.

ATF administrative totals use the following rule: an ATF assignment using the standard Day or Night shift counts as one day when it represents 24 hours. An ATF assignment with a custom administrative interval shorter than 24 hours counts as the actual number of hours. The normal core-workday hours are not subtracted from ATF totals.

Administration can enable the optional **Bug Report** sidebar page. Users can enter a description and reproduction steps and download a readable offline Markdown report. The report contains safe diagnostics only; it does not include planner records, contact details, or passwords.
