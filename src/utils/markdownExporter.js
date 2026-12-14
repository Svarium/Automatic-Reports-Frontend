import { formatReferenceDate, parseClassesRatio, parseCoursesProgress } from './formatters';
import { normalizeCommunicationKey, normalizeFeedbackKey } from './constants';

const isPresent = (val) => val !== null && val !== undefined;

/**
 * Builds a clean, structured Markdown document containing the backend response
 * enriched with any manual edits/observations added by the mentor.
 */
export const buildReportMarkdown = ({
    reportData,
    includeStudents,
    includeTeachers,
    generalSemaphore,
    generalTeacherSemaphore,
    hasRedWarning,
    hasTeacherRedWarning,
    semaphores,
    teacherSemaphores,
    groupFeedback,
    teacherSettings,
    teacherMetrics,
    studentObservations,
    teacherObservations,
    scheduledMentorings,
    completedMentorings,
    mentorName,
    locale,
    t,
}) => {
    if (!reportData) return '';

    const lines = [];
    const { school, students, teachers_pld, metadata } = reportData;

    // 1. Header & School Info
    lines.push(`# ${school?.id || 'Reporte'}`);
    lines.push('');
    lines.push(`- **${t('school.totalStudents')}:** ${school?.total_students ?? '-'}`);
    lines.push(`- **${t('school.totalGroups')}:** ${school?.total_student_groups ?? '-'}`);

    if (includeStudents && generalSemaphore && generalSemaphore !== 'gray') {
        lines.push(`- **${t('school.generalStatus')}:** ${t(`semaphores.${generalSemaphore}`)}`);
    }
    if (includeTeachers && generalTeacherSemaphore && generalTeacherSemaphore !== 'gray') {
        lines.push(`- **${t('teachers.generalStatus')}:** ${t(`semaphores.${generalTeacherSemaphore}`)}`);
    }
    if (includeStudents && hasRedWarning) {
        lines.push(`- ${t('school.redWarning')}`);
    }
    if (includeTeachers && hasTeacherRedWarning) {
        lines.push(`- ${t('school.teacherRedWarning')}`);
    }
    if (mentorName?.trim()) {
        lines.push(`- **${t('pdf.mentorResponsible')}** ${mentorName.trim()}`);
    }
    if (metadata?.generated_at) {
        lines.push(`- **${t('pdf.date')}** ${metadata.generated_at}`);
    }
    lines.push('');

    // 2. Students Section
    if (includeStudents && students) {
        lines.push(`## ${t('students.title')}`);
        lines.push('');

        if (students.summary) {
            const s = students.summary;
            lines.push(`### ${t('students.summary')}`);
            if (isPresent(s.mandatory_courses_full_completion_percent)) {
                lines.push(`- **${t('students.mandatoryRateTitle')}:** ${s.mandatory_courses_full_completion_percent.toFixed(1)}%`);
            }
            if (isPresent(s.mandatory_classes_avg_percent)) {
                lines.push(`- **${t('students.mandatoryClassesAvgTitle')}:** ${s.mandatory_classes_avg_percent.toFixed(1)}%`);
            }
            if (isPresent(s.digital_vitality_30d_avg)) {
                lines.push(`- **${t('students.vitalityTitle')} (30 ${t('common.days')}):** ${s.digital_vitality_30d_avg.toFixed(1)}%`);
            }
            if (isPresent(s.recent_progress_15d_avg)) {
                lines.push(`- **${t('students.recentProgressTitle')} (15 ${t('common.days')}):** ${s.recent_progress_15d_avg.toFixed(1)}%`);
            }
            if (isPresent(s.enrollment_reference_date)) {
                lines.push(`- **${t('students.enrollmentStart')}:** ${formatReferenceDate(s.enrollment_reference_date, locale)}`);
            }
            if (isPresent(s.avg_weeks_enrolled)) {
                lines.push(`- **${t('students.avgWeeksEnrolled')}:** ${t('students.weeksCount', { count: s.avg_weeks_enrolled })}`);
            }
            if (isPresent(s.mandatory_classes_pace_percent_per_week)) {
                lines.push(`- **${t('students.weeklyPace')}:** ${t('students.pacePerWeek', { value: s.mandatory_classes_pace_percent_per_week })}`);
            }
            lines.push('');
        }

        if (students.groups?.length > 0) {
            lines.push(`### ${t('students.groupsByRoute')}`);
            lines.push('');

            students.groups.forEach((group) => {
                const m = group.metrics || {};
                const groupSem = semaphores[group.route_name] || 'gray';
                const feedbacks = (groupFeedback[group.route_name] || []).map(normalizeFeedbackKey);
                const enrollDate = formatReferenceDate(m.enrollment_reference_date, locale);
                const totalClasses = parseClassesRatio(m.classes_completion_percent);
                const mandClasses = parseClassesRatio(m.mandatory_classes_completion_percent);
                const totalCourses = parseCoursesProgress(m.courses_completion_percent, t);
                const mandCourses = m.mandatory_courses_completion_percent !== null
                    ? parseCoursesProgress(m.mandatory_courses_completion_percent, t)
                    : null;

                lines.push(`#### ${group.route_name} (${group.students_count === 1 ? t('students.studentCount', { count: group.students_count }) : t('students.studentsCount', { count: group.students_count })})`);
                if (groupSem !== 'gray') {
                    lines.push(`- **${t('students.state')}:** ${t(`semaphores.${groupSem}`)}`);
                }
                if (feedbacks.length > 0) {
                    lines.push(`- **${t('students.feedbackPdf')}:** ${feedbacks.map((f) => t(`feedback.${f}`)).join(', ')}`);
                }
                if (enrollDate || isPresent(m.avg_weeks_enrolled)) {
                    const enrollParts = [
                        enrollDate ? t('students.enrollmentInline', { date: enrollDate }) : null,
                        isPresent(m.avg_weeks_enrolled) ? t('students.weeksShort', { count: m.avg_weeks_enrolled }) : null,
                    ].filter(Boolean);
                    lines.push(`- **${t('students.toggleGroupEnrollment')}:** ${enrollParts.join(' · ')}`);
                }
                if (mandClasses) {
                    lines.push(`- **${t('students.classProgress')} (${t('students.mandatoryClassesShort')}):** ${t('courses.mandatoryClassesRatio', { current: mandClasses.current, total: mandClasses.total, percent: mandClasses.percentFormatted })}`);
                }
                if (totalClasses) {
                    lines.push(`- **${t('students.classProgress')} (${t('students.totalClassesShort')}):** ${t('courses.mandatoryClassesRatio', { current: totalClasses.current, total: totalClasses.total, percent: totalClasses.percentFormatted })}`);
                }
                if (isPresent(m.mandatory_classes_pace_percent_per_week)) {
                    lines.push(`- **${t('students.weeklyPaceShort')}:** ${t('students.pacePerWeek', { value: m.mandatory_classes_pace_percent_per_week })}`);
                }
                if (mandCourses) {
                    lines.push(`- **${t('students.courseProgress')} (${t('students.mandatory')}):** ${mandCourses.label}`);
                }
                if (m.courses_completion_percent) {
                    lines.push(`- **${t('students.courseProgress')} (${t('students.totalCourses')}):** ${totalCourses.label}`);
                }
                if (isPresent(m.digital_vitality_30d_percent) || isPresent(m.digital_vitality_15d_percent)) {
                    lines.push(`- **${t('students.vitalityTitle')}:** 30d: ${m.digital_vitality_30d_percent?.toFixed(1) ?? '-'}% | 15d: ${m.digital_vitality_15d_percent?.toFixed(1) ?? '-'}%`);
                }
                if (isPresent(m.recent_progress_30d_percent) || isPresent(m.recent_progress_15d_percent)) {
                    lines.push(`- **${t('students.recentProgressTitle')}:** 30d: ${m.recent_progress_30d_percent?.toFixed(1) ?? '-'}% | 15d: ${m.recent_progress_15d_percent?.toFixed(1) ?? '-'}%`);
                }
                lines.push('');
            });
        }

        if (studentObservations?.trim()) {
            lines.push(`### ${t('students.observationsTitle')}`);
            lines.push('');
            lines.push(studentObservations.trim());
            lines.push('');
        }
    }

    // 3. Teachers Section
    if (includeTeachers && teachers_pld) {
        lines.push(`## ${t('teachers.title')}`);
        lines.push('');
        lines.push(`- **${t('teachers.totalTeachers')}:** ${teacherMetrics.totalTeachers}`);
        lines.push(`- **${t('teachers.finishedCertifications')}:** ${teacherMetrics.finishedCertifications}`);
        lines.push(`- **${t('teachers.certificationRate')}:** ${teacherMetrics.certificationRate.toFixed(1)}%`);
        if (generalTeacherSemaphore && generalTeacherSemaphore !== 'gray') {
            lines.push(`- **${t('teachers.generalStatus')}:** ${t(`semaphores.${generalTeacherSemaphore}`)}`);
        }
        lines.push('');

        const visibleTeachers = (teachers_pld.teachers || []).filter(
            (item) => !teacherSettings[item.name]?.isDeleted
        );

        if (visibleTeachers.length > 0) {
            lines.push(`### ${t('teachers.listTitle')}`);
            lines.push('');

            visibleTeachers.forEach((teacher) => {
                const rawSettings = teacherSettings[teacher.name] || { teaching: true, communication: 'fluid', deletedPlds: [] };
                const commKey = normalizeCommunicationKey(rawSettings.communication);
                const tSem = teacherSemaphores[teacher.name] || 'gray';
                const activePlds = (teacher.plds || []).filter(
                    (p) => !(rawSettings.deletedPlds || []).includes(p.certification_name)
                );

                lines.push(`#### ${teacher.name}`);
                lines.push(`- **${t('students.state')}:** ${t(`semaphores.${tSem}`)}`);
                lines.push(`- **${rawSettings.teaching ? t('teachers.teaching') : t('teachers.notTeaching')}** | **${t('teachers.communication')}** ${t(`communication.${commKey}`)}`);
                activePlds.forEach((pld) => {
                    lines.push(`  - ${pld.certification_name}: ${pld.progress_percent.toFixed(0)}%${pld.certified ? ' ✓' : ''}`);
                });
                lines.push('');
            });
        }

        if (scheduledMentorings > 0 || completedMentorings > 0) {
            const participation = scheduledMentorings > 0
                ? `${((completedMentorings / scheduledMentorings) * 100).toFixed(0)}%`
                : '0%';
            lines.push(`### ${t('mentoring.title')}`);
            lines.push(`- **${t('mentoring.scheduled')}:** ${scheduledMentorings}`);
            lines.push(`- **${t('mentoring.completed')}:** ${completedMentorings}`);
            lines.push(`- **${t('mentoring.participationRate')}** ${participation}`);
            lines.push('');
        }

        if (teacherObservations?.trim()) {
            lines.push(`### ${t('teachers.observationsTitle')}`);
            lines.push('');
            lines.push(teacherObservations.trim());
            lines.push('');
        }
    }

    return lines.join('\n').trim() + '\n';
};
