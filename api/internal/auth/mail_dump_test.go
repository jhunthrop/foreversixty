//go:build payloaddump

package auth

import (
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/mail"
)

// TestDumpEmails writes every email the server sends, the HTML part and its plain text, to
// $REVIEW_PAYLOADS_DIR/mail for the review captures (go test -tags payloaddump). The subscribe
// confirmation is dumped by its own package.
func TestDumpEmails(t *testing.T) {
	dir := os.Getenv("REVIEW_PAYLOADS_DIR")
	if dir == "" {
		t.Skip("REVIEW_PAYLOADS_DIR is not set")
	}
	sent := time.Date(2026, time.November, 10, 18, 0, 0, 0, time.UTC)
	must := func(m mail.Message, err error) mail.Message {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
		return m
	}
	emails := map[string]mail.Message{
		"sign-in": must(signInEmail("kraggor@example.com",
			"https://api.foreversixty.gg/v1/auth/email/callback?token=0f3c9a1e7b2d4c6a8e0f1b3d5c7a9e1f", sent)),
	}
	writeDumpedEmails(t, filepath.Join(dir, "mail"), emails)
}

// writeDumpedEmails writes each message as <name>.html and <name>.txt, with its subject on the
// text's first line.
func writeDumpedEmails(t *testing.T, dir string, emails map[string]mail.Message) {
	t.Helper()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	for name, m := range emails {
		if err := os.WriteFile(filepath.Join(dir, name+".html"), []byte(m.HTML), 0o644); err != nil {
			t.Fatal(err)
		}
		text := "Subject: " + m.Subject + "\n\n" + m.Text
		if err := os.WriteFile(filepath.Join(dir, name+".txt"), []byte(text), 0o644); err != nil {
			t.Fatal(err)
		}
	}
}
