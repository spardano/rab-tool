import React from 'react';
import { AhspCandidate, AhspItemDetail } from '@/features/ahsp-search';
import { Project } from '@/features/projects';
import { AddCategoryBox } from './AddCategoryBox';
import { CategoryCard } from './CategoryCard';
import { TotalsSummary } from './TotalsSummary';

export interface CategoryListProps {
  project: Project;
  searchCandidates?: AhspCandidate[];
  onSelectCandidate: (candidate: AhspCandidate) => void;
  onFetchDetail: (ahspId: string) => Promise<AhspItemDetail | null>;
  getCachedDetail: (ahspId: string) => AhspItemDetail | undefined;
  isLoadingDetail?: boolean;
  detailError?: string | null;
}

export const CategoryList: React.FC<CategoryListProps> = ({
  project,
  searchCandidates,
  onSelectCandidate,
  onFetchDetail,
  getCachedDetail,
  isLoadingDetail,
  detailError,
}) => {
  const categories = project.categories || [];
  const hasCategories = categories.length > 0;
  const hasItemsAnywhere = categories.some((c) => (c.items || []).length > 0);

  return (
    <div className="flex flex-col gap-6">
      {hasCategories ? (
        <div className="flex flex-col gap-6">
          {categories.map((cat, idx) => (
            <CategoryCard
              key={cat.id}
              projectId={project.id}
              category={cat}
              categoryIndex={idx}
              searchCandidates={searchCandidates}
              onSelectCandidate={onSelectCandidate}
              onFetchDetail={onFetchDetail}
              getCachedDetail={getCachedDetail}
              isLoadingDetail={isLoadingDetail}
              detailError={detailError}
            />
          ))}
        </div>
      ) : null}

      {/* New category box always below the list */}
      <AddCategoryBox projectId={project.id} />

      {/* Overall totals if items exist */}
      {hasItemsAnywhere && (
        <TotalsSummary project={project} />
      )}
    </div>
  );
};
