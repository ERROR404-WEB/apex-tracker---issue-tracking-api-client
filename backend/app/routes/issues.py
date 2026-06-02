
from fastapi import APIRouter, HTTPException, status
from app.schemas import IssueCreate, IssueUpdate, IssueOut, IssueStatus
from app.storage import load_data, save_data
import uuid
from typing import List

router = APIRouter(prefix = '/api/issues', tags = ['issues'])

@router.get("/", response_model=List[IssueOut])
def get_issues():
    """Get All Issues"""
    issues = load_data()
    return issues

@router.post("/", response_model=IssueOut,status_code = status.HTTP_201_CREATED)
def create_issues(issue: IssueCreate):
    """Creates Issues"""
    issues = load_data()
    new_issue = {
        "id": str(uuid.uuid4()),
        "title": issue.title,
        "desc": issue.desc,
        "priority": issue.priority,
        "status": IssueStatus.open
    }

    issues.append(new_issue)
    save_data(issues)
    return new_issue

@router.get("/{issue_id}", response_model=IssueOut, status_code=status.HTTP_201_CREATED)
def get_issue(issue_id: str):
    """Get Issue Details"""
    issues = load_data()
    for issue in issues:
        if issue["id"] == issue_id:
            return issue 

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Issue not found")

@router.put("/{issue_id}", response_model=IssueOut, status_code=status.HTTP_201_CREATED)
def update_issue(payload: IssueUpdate, issue_id: str):
    """Update Issue Details"""
    issues = load_data()
    for issue in issues:
        if issue["id"] == issue_id:
            if payload.title is not None:
                issue["title"] = payload.title
            if payload.desc is not None:
                issue["desc"] = payload.desc
            if payload.priority is not None:
                issue["priority"] = payload.priority
            if payload.status is not None:
                issue["status"] = payload.status

            save_data(issues)
            return issue 

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Issue not found")

@router.delete("/{issue_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_issue(issue_id: str):    
    """Delete Issue"""
    issues = load_data()
    for issue in issues:
        if issue["id"] == issue_id:
            issues.remove(issue)
            save_data(issues)
            return 

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Issue not found")