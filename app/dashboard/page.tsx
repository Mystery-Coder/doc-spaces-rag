import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Box, Button, Container, Flex, Heading, Text, Avatar } from "@radix-ui/themes";
import { signOut } from "@/app/actions/auth";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/signin");

  const displayName =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email;

  const avatarUrl = user.user_metadata?.avatar_url;
  const initials = (displayName as string)
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Box style={{ minHeight: "100vh", background: "var(--gray-2)" }}>
      {/* Nav */}
      <Box
        style={{
          borderBottom: "1px solid var(--gray-4)",
          background: "var(--color-background)",
        }}
      >
        <Container size="4">
          <Flex align="center" justify="between" py="3">
            <Flex align="center" gap="2">
              <Box
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "var(--indigo-9)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text size="2" weight="bold" style={{ color: "#fff" }}>
                  DS
                </Text>
              </Box>
              <Text size="4" weight="bold" style={{ color: "var(--gray-12)" }}>
                Doc Spaces
              </Text>
            </Flex>
            <Flex align="center" gap="3">
              <Avatar
                src={avatarUrl}
                fallback={initials ?? "?"}
                size="2"
                radius="full"
              />
              <form action={signOut}>
                <Button variant="ghost" size="2" color="gray" type="submit">
                  Sign out
                </Button>
              </form>
            </Flex>
          </Flex>
        </Container>
      </Box>

      {/* Content */}
      <Container size="3" py="9">
        <Flex direction="column" gap="2">
          <Heading size="7" style={{ color: "var(--gray-12)" }}>
            Welcome, {displayName} 👋
          </Heading>
          <Text color="gray" size="4">
            Signed in as <strong>{user.email}</strong>
          </Text>
          <Text color="gray" size="2" mt="1">
            Provider:{" "}
            {user.app_metadata?.provider ?? "email"}
          </Text>
        </Flex>
      </Container>
    </Box>
  );
}
