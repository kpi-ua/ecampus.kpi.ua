import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type SearchParams } from 'nuqs/server';
import { Suspense } from 'react';

import { getDeanStudent } from '@/actions/dean.actions';
import { Heading2 } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { type LocaleProps } from '@/types/locale-props';

import { DeanPageLayout } from '../../../components/dean-page-layout';
import { StudentAttestationTable } from './components/student-attestation-table';
import { StudentMonitoringTable } from './components/student-monitoring-table';
import { StudentSessionTable } from './components/student-session-table';
import { StudentSummary } from './components/student-summary';
import { StudentSurveyTable } from './components/student-survey-table';

const INTL_NAMESPACE = 'private.dean';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return {
    title: t('studentRecord'),
  };
}

interface Props {
  params: Promise<{ studentId: string }>;
  searchParams: Promise<SearchParams>;
}

export default async function DeanStudentPage({ params, searchParams }: Props) {
  const { studentId } = await params;
  const { tab } = await searchParams;
  const id = Number(studentId);

  const student = await getDeanStudent(id);

  if (!student) {
    notFound();
  }
  const t = await getTranslations(INTL_NAMESPACE);

  return (
    <DeanPageLayout studentName={student.fullName}>
      <Card className="grid min-w-0 gap-6 rounded-3xl p-4 sm:p-6">
        <Heading2 className="text-lg leading-7 lg:text-lg lg:leading-7">{student.fullName}</Heading2>
        <StudentSummary student={student} />
        <Tabs key={id} defaultValue={tab === 'monitoring' ? 'monitoring' : 'surveys'} activationMode="manual">
          <div className="overflow-x-auto">
            <TabsList className="bg-white" size="small" aria-label={t('studentRecord')}>
              <TabsTrigger value="surveys">{t('surveys')}</TabsTrigger>
              <TabsTrigger value="attestations">{t('attestations')}</TabsTrigger>
              <TabsTrigger value="monitoring">{t('monitoring')}</TabsTrigger>
              <TabsTrigger value="session">{t('session')}</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent className="mt-6" value="surveys">
            <StudentSurveyTable surveys={student.surveys} />
          </TabsContent>
          <TabsContent className="mt-6" value="attestations">
            <StudentAttestationTable attestations={student.attestations} />
          </TabsContent>
          <TabsContent className="mt-6" value="monitoring">
            <StudentMonitoringTable sheets={student.monitoringSheets} studentId={id} />
          </TabsContent>
          <TabsContent className="mt-6" value="session">
            <Suspense fallback={<Skeleton className="h-8 w-full" />}>
              <StudentSessionTable studentId={id} />
            </Suspense>
          </TabsContent>
        </Tabs>
      </Card>
    </DeanPageLayout>
  );
}
