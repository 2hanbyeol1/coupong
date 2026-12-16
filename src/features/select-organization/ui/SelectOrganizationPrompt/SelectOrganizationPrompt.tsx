"use client";
import { ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getMyOrganizationIdsOption } from "@/entities/organization/api/query";
import { BottomSheet, Button } from "@/shared/ui";
import { InfoMessage } from "@/shared/ui/InfoMessage";

import useAddOrganizationModal from "../../../add-organization/ui/AddOrganizationButton/useAddOrganizationModal";
import { MyOrganizationList } from "../MyOrganizationList";

interface SelectOrganizationPromptProps {
  /** 그룹을 확인하는 동안, 또는 가장 최근 그룹이 자동으로 선택되기 직전에 보여줄 화면 */
  fallback?: ReactNode;
}

/**
 * 선택한 그룹이 없을 때의 안내
 * - 속한 그룹이 없으면 그룹 만들기 버튼을 보여줌
 * - 속한 그룹이 있으면 가장 최근에 들어간 그룹이 자동으로 선택되므로(SelectedOrganizationSync) 그동안 fallback을 보여줌
 * - 그룹을 확인하지 못했을 때만 직접 고르도록 그룹 선택 버튼을 보여줌
 */
function SelectOrganizationPrompt({
  fallback = null,
}: SelectOrganizationPromptProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const openAddOrganizationModal = useAddOrganizationModal();
  const { data: myOrganizationIds, isError } = useQuery({
    ...getMyOrganizationIdsOption(),
    throwOnError: false,
  });
  const closeSheet = () => setIsSheetOpen(false);

  if (myOrganizationIds?.length === 0)
    return (
      <InfoMessage
        title="아직 참여한 그룹이 없어요"
        description={
          "그룹을 만들어 쿠폰을 모아보세요\n초대를 받으면 그 그룹에도 들어갈 수 있어요"
        }
        action={
          <Button size="sm" onClick={openAddOrganizationModal}>
            그룹 만들기
          </Button>
        }
      />
    );

  if (!isError) return fallback;

  return (
    <>
      <InfoMessage
        title="그룹을 선택해 주세요"
        description="쿠폰을 확인하려면 그룹을 선택해 주세요"
        action={
          <Button size="sm" onClick={() => setIsSheetOpen(true)}>
            그룹 선택하기
          </Button>
        }
      />
      <BottomSheet open={isSheetOpen} onClose={closeSheet} title="그룹 선택">
        <MyOrganizationList onSelect={closeSheet} />
      </BottomSheet>
    </>
  );
}

export default SelectOrganizationPrompt;
