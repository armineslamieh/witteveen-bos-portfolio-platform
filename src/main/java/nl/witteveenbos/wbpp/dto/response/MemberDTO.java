package nl.witteveenbos.wbpp.dto.response;

public class MemberDTO {
    private Long userId;
    private String fullName;
    private String role;

    public MemberDTO() {
    }

    public MemberDTO(Long userId, String fullName, String role) {
        this.userId = userId;
        this.fullName = fullName;
        this.role = role;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
