//go:build payloaddump

package brand

import (
	"os"
	"path/filepath"
	"testing"
)

// TestDumpSupporterRoleIcon writes the Supporter role icon beside the Discord review
// (REVIEW_DIR) as supporter-role-icon.png.
func TestDumpSupporterRoleIcon(t *testing.T) {
	dir := os.Getenv("REVIEW_DIR")
	if dir == "" {
		t.Skip("REVIEW_DIR not set")
	}
	png, err := SupporterRoleIcon()
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "supporter-role-icon.png"), png, 0o600); err != nil {
		t.Fatal(err)
	}
}
