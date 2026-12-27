package com.rce.complaint_box.config;

import com.rce.complaint_box.model.*;
import com.rce.complaint_box.model.enums.ComplaintStatus;
import com.rce.complaint_box.model.enums.Gender;
import com.rce.complaint_box.model.enums.Role;
import com.rce.complaint_box.repository.ComplaintTypeRepository;
import com.rce.complaint_box.repository.DepartmentRepository;
import com.rce.complaint_box.repository.complaint.ComplaintRepository;
import com.rce.complaint_box.repository.user.UserRepository;
import com.rce.complaint_box.service.SequenceGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ComplaintTypeRepository complaintTypeRepository;
    private final ComplaintRepository complaintRepository;
    private final SequenceGenerator sequenceGenerator;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedDepartments();
        seedUsers();
        seedComplaintTypes();
        seedComplaints();
    }

    private void seedDepartments() {
        if (departmentRepository.count() > 0) {
            return;
        }

        log.info("Seeding initial departments...");
        departmentRepository.saveAll(List.of(
                new Department("CSE", "Computer Science & Engineering",
                        List.of(new Section("A"), new Section("B"), new Section("C"))),
                new Department("ECE", "Electronics & Communication Engineering",
                        List.of(new Section("A"), new Section("B"))),
                new Department("MECH", "Mechanical Engineering",
                        List.of(new Section("A"))),
                new Department("CIVIL", "Civil Engineering",
                        List.of(new Section("A")))
        ));
        log.info("Departments seeded successfully.");
    }

    private void seedUsers() {
        if (userRepository.count() > 0) {
            return;
        }

        log.info("Seeding initial users (admin, mentors, students)...");

        List<User> users = new ArrayList<>();

        // 1. Admin
        users.add(createAdmin(1L, "admin", "admin123", "System Administrator", "admin@rce.ac.in", Gender.MALE, "9876543210"));

        // 2-4. Mentors
        users.add(createMentor(2L, "mentor_cse", "mentor123", "Dr. Rajesh Kumar", "mentor.cse@rce.ac.in",
                Gender.MALE, "9876501101", "EMP101", "Associate Professor", "CSE",
                List.of(new AssignedDepartmentDetails("CSE", new ArrayList<>(List.of("A", "B"))))));

        users.add(createMentor(3L, "mentor_ece", "mentor123", "Prof. Priya Sharma", "mentor.ece@rce.ac.in",
                Gender.FEMALE, "9876501102", "EMP102", "Assistant Professor", "ECE",
                List.of(new AssignedDepartmentDetails("ECE", new ArrayList<>(List.of("A", "B"))))));

        users.add(createMentor(4L, "mentor_mech", "mentor123", "Dr. Vikram Nair", "mentor.mech@rce.ac.in",
                Gender.MALE, "9876501103", "EMP103", "Professor & HOD", "MECH",
                List.of(
                        new AssignedDepartmentDetails("MECH", new ArrayList<>(List.of("A"))),
                        new AssignedDepartmentDetails("CIVIL", new ArrayList<>(List.of("A")))
                )));

        // 5-10. Students
        users.add(createStudent(5L, "student_20rce001", "student123", "Arun Varma", "student001@rce.ac.in",
                Gender.MALE, "9848011001", "20RCE001", "CSE", "A", "2024-2028"));

        users.add(createStudent(6L, "student_20rce002", "student123", "Sneha Reddy", "student002@rce.ac.in",
                Gender.FEMALE, "9848011002", "20RCE002", "CSE", "A", "2024-2028"));

        users.add(createStudent(7L, "student_20rce015", "student123", "Kiran Patel", "student015@rce.ac.in",
                Gender.MALE, "9848011015", "20RCE015", "CSE", "B", "2024-2028"));

        users.add(createStudent(8L, "student_20rce101", "student123", "Ananya Iyer", "student101@rce.ac.in",
                Gender.FEMALE, "9848011101", "20RCE101", "ECE", "A", "2024-2028"));

        users.add(createStudent(9L, "student_20rce108", "student123", "Rohan Verma", "student108@rce.ac.in",
                Gender.MALE, "9848011108", "20RCE108", "ECE", "B", "2023-2027"));

        users.add(createStudent(10L, "student_20rce201", "student123", "Meera Krishnan", "student201@rce.ac.in",
                Gender.FEMALE, "9848011201", "20RCE201", "MECH", "A", "2023-2027"));

        userRepository.saveAll(users);
        sequenceGenerator.setSequence(User.sequenceName, users.size());
        log.info("Users seeded successfully ({} users).", users.size());
    }

    private User createAdmin(long id, String username, String rawPassword, String name, String email,
                             Gender gender, String mobile) {
        User admin = new User();
        admin.setId(id);
        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode(rawPassword));
        admin.setName(name);
        admin.setEmail(email);
        admin.setRole(Role.ADMIN);
        admin.setGender(gender);
        admin.setMobile(mobile);
        admin.setDob(Date.from(Instant.parse("1985-06-15T00:00:00Z")));
        admin.setBanned(false);
        admin.setCreatedAt(new Date());
        return admin;
    }

    private User createMentor(long id, String username, String rawPassword, String name, String email,
                              Gender gender, String mobile, String employeeId, String designation,
                              String department, List<AssignedDepartmentDetails> assignedDepartments) {
        User mentor = new User();
        mentor.setId(id);
        mentor.setUsername(username);
        mentor.setPassword(passwordEncoder.encode(rawPassword));
        mentor.setName(name);
        mentor.setEmail(email);
        mentor.setRole(Role.MENTOR);
        mentor.setGender(gender);
        mentor.setMobile(mobile);
        mentor.setDob(Date.from(Instant.parse("1982-09-20T00:00:00Z")));
        mentor.setBanned(false);
        mentor.setCreatedAt(new Date());

        MentorDetails mentorDetails = new MentorDetails();
        mentorDetails.setEmployeeID(employeeId);
        mentorDetails.setDesignation(designation);
        mentorDetails.setDepartment(department);
        mentorDetails.setAssignedDepartments(new ArrayList<>(assignedDepartments));
        mentor.setMentorDetails(mentorDetails);
        return mentor;
    }

    private User createStudent(long id, String username, String rawPassword, String name, String email,
                               Gender gender, String mobile, String rollNumber, String department,
                               String section, String academicYear) {
        User student = new User();
        student.setId(id);
        student.setUsername(username);
        student.setPassword(passwordEncoder.encode(rawPassword));
        student.setName(name);
        student.setEmail(email);
        student.setRole(Role.STUDENT);
        student.setGender(gender);
        student.setMobile(mobile);
        student.setDob(Date.from(Instant.parse("2005-04-12T00:00:00Z")));
        student.setBanned(false);
        student.setCreatedAt(new Date());

        StudentDetails studentDetails = new StudentDetails();
        studentDetails.setRollNumber(rollNumber);
        studentDetails.setDepartment(department);
        studentDetails.setSection(section);
        studentDetails.setAcademicYear(academicYear);
        student.setStudentDetails(studentDetails);
        return student;
    }

    private void seedComplaintTypes() {
        // Dynamic Form 1: Hostel Maintenance
        String hostelFormJson = """
                [
                  {
                    "id": "f_block",
                    "elementType": "field",
                    "fieldType": "select-field",
                    "name": "block",
                    "label": "Hostel Block",
                    "placeholder": "Select your block",
                    "required": true,
                    "options": [
                      {"label": "A-Block (Boys)", "value": "A_BLOCK"},
                      {"label": "B-Block (Boys)", "value": "B_BLOCK"},
                      {"label": "C-Block (Boys)", "value": "C_BLOCK"},
                      {"label": "Girls Hostel Block 1", "value": "GIRLS_1"}
                    ]
                  },
                  {
                    "id": "f_room",
                    "elementType": "field",
                    "fieldType": "text-field",
                    "type": "text",
                    "name": "roomNumber",
                    "label": "Room Number",
                    "placeholder": "e.g. 204",
                    "required": true
                  },
                  {
                    "id": "f_category",
                    "elementType": "field",
                    "fieldType": "radio-field",
                    "name": "category",
                    "label": "Issue Category",
                    "layout": "row",
                    "defaultValue": "ELECTRICAL",
                    "required": true,
                    "options": [
                      {"label": "Electrical", "value": "ELECTRICAL"},
                      {"label": "Plumbing", "value": "PLUMBING"},
                      {"label": "Carpentry", "value": "CARPENTRY"},
                      {"label": "Cleanliness", "value": "CLEANLINESS"}
                    ]
                  },
                  {
                    "id": "f_desc",
                    "elementType": "field",
                    "fieldType": "text-area",
                    "name": "issueDetails",
                    "label": "Specific Issue Details",
                    "placeholder": "Please describe the maintenance issue in detail...",
                    "required": true
                  },
                  {
                    "id": "f_photo",
                    "elementType": "field",
                    "fieldType": "file-input-field",
                    "name": "photoAttachment",
                    "label": "Photo / Evidence (optional)",
                    "placeholder": "Upload photo or evidence",
                    "accept": "image",
                    "multiple": false,
                    "required": false
                  }
                ]
                """.trim();

        // Dynamic Form 2: Academic & Laboratory Issue
        String academicFormJson = """
                [
                  {
                    "id": "f_course",
                    "elementType": "field",
                    "fieldType": "text-field",
                    "type": "text",
                    "name": "courseCode",
                    "label": "Course / Subject Code",
                    "placeholder": "e.g. CS301 - Operating Systems",
                    "required": true
                  },
                  {
                    "id": "f_lab",
                    "elementType": "field",
                    "fieldType": "text-field",
                    "type": "text",
                    "name": "labRoom",
                    "label": "Lab Room / Equipment ID",
                    "placeholder": "e.g. System No. 42 / Lab 3",
                    "required": false
                  },
                  {
                    "id": "f_remarks",
                    "elementType": "field",
                    "fieldType": "text-area",
                    "name": "remarks",
                    "label": "Grievance Remarks",
                    "placeholder": "Explain the academic or lab issue...",
                    "required": true
                  }
                ]
                """.trim();

        // Dynamic Form 3: Campus Facilities
        String campusFormJson = """
                [
                  {
                    "id": "f_location",
                    "elementType": "field",
                    "fieldType": "text-field",
                    "type": "text",
                    "name": "location",
                    "label": "Campus Location / Building",
                    "placeholder": "e.g. Central Library 2nd Floor",
                    "required": true
                  },
                  {
                    "id": "f_facility",
                    "elementType": "field",
                    "fieldType": "select-field",
                    "name": "facilityType",
                    "label": "Facility Type",
                    "placeholder": "Select facility",
                    "required": true,
                    "options": [
                      {"label": "Library", "value": "LIBRARY"},
                      {"label": "Canteen / Mess", "value": "CANTEEN"},
                      {"label": "Sports Complex", "value": "SPORTS"},
                      {"label": "Wi-Fi & Network", "value": "WIFI"},
                      {"label": "Restrooms", "value": "RESTROOMS"}
                    ]
                  },
                  {
                    "id": "f_details",
                    "elementType": "field",
                    "fieldType": "text-area",
                    "name": "details",
                    "label": "Description of the Problem",
                    "placeholder": "Describe what needs repair or attention...",
                    "required": true
                  }
                ]
                """.trim();

        if (complaintTypeRepository.count() == 0) {
            log.info("Seeding initial dynamic complaint types (forms)...");
            ComplaintType hostel = new ComplaintType(1L, "Hostel Maintenance",
                    "Hostel electrical, plumbing, sanitation, and room repair complaints", hostelFormJson, new Date(), new Date());

            ComplaintType academic = new ComplaintType(2L, "Academic & Lab Issues",
                    "Curriculum, lecture halls, computer laboratories, and experimental apparatus issues", academicFormJson, new Date(), new Date());

            ComplaintType campus = new ComplaintType(3L, "Campus Facilities & Infrastructure",
                    "General campus amenities including library, Wi-Fi, canteen, and sports facilities", campusFormJson, new Date(), new Date());

            complaintTypeRepository.saveAll(List.of(hostel, academic, campus));
            sequenceGenerator.setSequence(ComplaintType.sequenceName, 3);
            log.info("Dynamic complaint types (forms) seeded successfully.");
        } else {
            // Self-healing migration for existing database seed data
            ComplaintType existingHostel = complaintTypeRepository.findByTitle("Hostel Maintenance");
            if (existingHostel != null && existingHostel.getFields() != null &&
                    (existingHostel.getFields().contains("\"file-field\"") || existingHostel.getFields().contains("\"name\": \"description\""))) {
                existingHostel.setFields(hostelFormJson);
                existingHostel.setUpdatedAt(new Date());
                complaintTypeRepository.save(existingHostel);
                log.info("Migrated existing Hostel Maintenance schema to corrected JSON definition.");
            }
        }
    }

    private void seedComplaints() {
        if (complaintRepository.count() > 0) {
            return;
        }

        log.info("Seeding realistic sample complaints...");
        Instant now = Instant.now();

        List<Complaint> complaints = List.of(
                buildComplaint(1L, "20RCE001", "CSE", "A", 1L,
                        "Ceiling fan regulator sparking in Room 204",
                        "Fan regulator emits sparks and burning smell when switched to speed 3.",
                        ComplaintStatus.RESOLVED, false,
                        daysAgo(now, 9), daysAgo(now, 7),
                        orderedMap("block", "A_BLOCK", "roomNumber", "204", "category", "ELECTRICAL",
                                "issueDetails", "Sparking noticed near the wall switchboard since Tuesday evening."),
                        List.of(
                                action(1L, "IN_PROGRESS", "MENTOR-EMP101", daysAgo(now, 8), "Forwarded to hostel maintenance electrician."),
                                action(1L, "RESOLVED", "ADMIN", daysAgo(now, 7), "Regulator and switchboard replaced and tested.")
                        )),

                buildComplaint(2L, "20RCE001", "CSE", "A", 2L,
                        "Operating Systems Lab workstations failing to boot",
                        "Systems 14 through 18 in CSE Lab 3 fail with PXE boot errors during OS lab hours.",
                        ComplaintStatus.IN_PROGRESS, false,
                        daysAgo(now, 6), daysAgo(now, 5),
                        orderedMap("courseCode", "CS301 - Operating Systems", "labRoom", "Lab 3 / Systems 14-18",
                                "remarks", "Students are having to share systems during afternoon practical sessions."),
                        List.of(
                                action(2L, "IN_PROGRESS", "MENTOR-EMP101", daysAgo(now, 5), "Lab technician scheduled to re-image SSDs.")
                        )),

                buildComplaint(3L, "20RCE001", "CSE", "A", 3L,
                        "Wi-Fi dead zone on Central Library 2nd Floor",
                        "Campus Wi-Fi drops every few minutes in the silent reading wing.",
                        ComplaintStatus.ESCALATED, false,
                        daysAgo(now, 4), daysAgo(now, 3),
                        orderedMap("location", "Central Library 2nd Floor - East Wing", "facilityType", "WIFI",
                                "details", "Authentication succeeds but packets drop continuously during peak hours."),
                        List.of(
                                action(3L, "ESCALATED", "MENTOR-EMP101", daysAgo(now, 3), "Escalated to IT Infrastructure team for AP replacement.")
                        )),

                buildComplaint(4L, "20RCE001", "CSE", "A", 1L,
                        "Leaking washbasin pipe in A-Block 2nd floor",
                        "Continuous water drip from the washbasin drain pipe causing slippery floor.",
                        ComplaintStatus.PENDING, false,
                        daysAgo(now, 1), daysAgo(now, 1),
                        orderedMap("block", "A_BLOCK", "roomNumber", "Washroom 2F", "category", "PLUMBING",
                                "issueDetails", "PVC trap joint has cracked and leaks whenever taps are used."),
                        List.of()),

                buildComplaint(5L, "20RCE002", "CSE", "A", 3L,
                        "Insufficient drinking water coolers near Auditorium",
                        "Only one dispenser is operational near the main auditorium block.",
                        ComplaintStatus.RESOLVED, false,
                        daysAgo(now, 8), daysAgo(now, 6),
                        orderedMap("location", "Main Auditorium Ground Corridor", "facilityType", "RESTROOMS",
                                "details", "Second water cooler unit needs compressor servicing before afternoon classes."),
                        List.of(
                                action(5L, "RESOLVED", "ADMIN", daysAgo(now, 6), "Cooling unit serviced and water filter cartridge replaced.")
                        )),

                buildComplaint(6L, "20RCE015", "CSE", "B", 2L,
                        "Projector color distortion in Lecture Hall 202",
                        "HDMI display has a heavy green tint making code slides unreadable.",
                        ComplaintStatus.PENDING, false,
                        daysAgo(now, 2), daysAgo(now, 2),
                        orderedMap("courseCode", "CS304 - Database Management Systems", "labRoom", "LH-202",
                                "remarks", "Issue appears related to the ceiling HDMI coupler cable."),
                        List.of()),

                buildComplaint(7L, "20RCE101", "ECE", "A", 2L,
                        "Oscilloscope probe calibration drift in Analog Lab",
                        "Bench 4 CRO channel B shows 20% voltage offset on square wave test.",
                        ComplaintStatus.IN_PROGRESS, false,
                        daysAgo(now, 5), daysAgo(now, 4),
                        orderedMap("courseCode", "EC204 - Analog Electronics", "labRoom", "Analog Lab / Bench 4",
                                "remarks", "Affects experiment readings for B.Tech 2nd year batch."),
                        List.of(
                                action(7L, "IN_PROGRESS", "MENTOR-EMP102", daysAgo(now, 4), "Replacement probe ordered from central stores.")
                        )),

                buildComplaint(8L, "20RCE108", "ECE", "B", 1L,
                        "Broken wardrobe latch in B-Block Room 112",
                        "Wooden cupboard door hinge and latch came loose.",
                        ComplaintStatus.REJECTED, false,
                        daysAgo(now, 7), daysAgo(now, 6),
                        orderedMap("block", "B_BLOCK", "roomNumber", "112", "category", "CARPENTRY",
                                "issueDetails", "Duplicate ticket submitted; carpenter already fixed lock under earlier inspection."),
                        List.of(
                                action(8L, "REJECTED", "MENTOR-EMP102", daysAgo(now, 6), "Duplicate report; repair completed under maintenance log #44.")
                        )),

                buildComplaint(9L, "20RCE201", "MECH", "A", 2L,
                        "CAD Lab AutoCAD license server timeout",
                        "Workstations lose floating license connection every 20 minutes.",
                        ComplaintStatus.PENDING, false,
                        daysAgo(now, 3), daysAgo(now, 3),
                        orderedMap("courseCode", "ME302 - Computer Aided Design", "labRoom", "CAD Lab / All Terminals",
                                "remarks", "License daemon needs restart or firewall rule update."),
                        List.of()),

                buildComplaint(10L, null, "CSE", "A", 3L,
                        "Canteen hygiene and tray sanitization feedback",
                        "Requesting regular sanitization of dining tables between lunch batches.",
                        ComplaintStatus.IN_PROGRESS, true,
                        daysAgo(now, 2), daysAgo(now, 1),
                        orderedMap("location", "Main Student Canteen", "facilityType", "CANTEEN",
                                "details", "Peak lunch rush between 12:45 PM and 1:30 PM leaves tables uncleaned."),
                        List.of(
                                action(10L, "IN_PROGRESS", "ADMIN", daysAgo(now, 1), "Canteen committee instructed to add two dedicated cleaning staff during lunch hours.")
                        ))
        );

        complaintRepository.saveAll(complaints);
        sequenceGenerator.setSequence(Complaint.sequenceName, complaints.size());

        // Sync student complaintDetails counters & recentComplaints
        Map<String, List<Complaint>> byRoll = new HashMap<>();
        for (Complaint c : complaints) {
            if (c.getRaisedBy() != null) {
                byRoll.computeIfAbsent(c.getRaisedBy(), k -> new ArrayList<>()).add(c);
            }
        }

        for (Map.Entry<String, List<Complaint>> entry : byRoll.entrySet()) {
            userRepository.findByStudentDetailsRollNumber(entry.getKey()).ifPresent(student -> {
                List<Complaint> list = entry.getValue().stream()
                        .sorted((a, b) -> b.getId().compareTo(a.getId()))
                        .toList();
                ComplaintDetails details = new ComplaintDetails();
                details.setTotalComplaints(list.size());
                details.setTotalPending((int) list.stream().filter(c -> c.getStatus() == ComplaintStatus.PENDING).count());
                details.setTotalInProgress((int) list.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count());
                details.setTotalResolved((int) list.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count());
                details.setTotalRejected((int) list.stream().filter(c -> c.getStatus() == ComplaintStatus.REJECTED).count());
                details.setTotalEscalated((int) list.stream().filter(c -> c.getStatus() == ComplaintStatus.ESCALATED).count());
                details.setRecentComplaints(new ArrayList<>(list.subList(0, Math.min(10, list.size()))));
                student.setComplaintDetails(details);
                userRepository.save(student);
            });
        }

        log.info("Sample complaints seeded successfully ({} complaints).", complaints.size());
    }

    private Complaint buildComplaint(long id, String raisedBy, String dept, String section, long typeId,
                                     String title, String description, ComplaintStatus status, boolean anonymous,
                                     Date createdAt, Date updatedAt, Map<String, Object> meta,
                                     List<ComplaintAction> actions) {
        Complaint c = new Complaint();
        c.setId(id);
        c.setRaisedBy(raisedBy);
        c.setRaisedFromDepartment(dept);
        c.setRaisedFromSection(section);
        c.setComplaintTypeId(typeId);
        c.setTitle(title);
        c.setDescription(description);
        c.setStatus(status);
        c.setAnonymous(anonymous);
        c.setCreatedAt(createdAt);
        c.setUpdatedAt(updatedAt);
        c.setMeta(meta);
        c.setActions(new ArrayList<>(actions));
        return c;
    }

    private ComplaintAction action(long complaintId, String actionType, String performedBy, Date performedAt, String remarks) {
        return new ComplaintAction(complaintId, actionType, performedBy, performedAt, remarks);
    }

    private Date daysAgo(Instant base, int days) {
        return Date.from(base.minus(days, ChronoUnit.DAYS));
    }

    private Map<String, Object> orderedMap(Object... kv) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i + 1 < kv.length; i += 2) {
            map.put(String.valueOf(kv[i]), kv[i + 1]);
        }
        return map;
    }
}
