package chat_utils

import (
	"social-network/pkg/db/sqlite"
	"social-network/pkg/utils"
)

func GetGroupMembers(groupId int) ([]int, error) {
	query := `SELECT userId FROM GroupMembers WHERE groupId = ?`
	stmt, err := sqlite.GetDB().Prepare(query)
	if err != nil {
		utils.LogInfo("GetGroupMembersChatUtils1", err.Error())
		return nil, err
	}
	defer stmt.Close()

	rows, err := stmt.Query(groupId)
	if err != nil {
		utils.LogInfo("GetGroupMembersChatUtils2", err.Error())
		return nil, err
	}
	defer rows.Close()

	var userIds []int
	for rows.Next() {
		var userId int
		if err := rows.Scan(&userId); err != nil {
			utils.LogInfo("GetGroupMembersChatUtils3", err.Error())
			return nil, err
		}
		userIds = append(userIds, userId)
	}
	return userIds, nil
}

//comment for stash update