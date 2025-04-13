"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LoginBody, useLogin } from "@/api/endpoints/auth";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  identifier: z.string().min(1, {
    message: "Username/Email is required.",
  }),
  password: z.string().min(1, {
    message: "Password is required.",
  }),
});

export default function Login() {
  const { login } = useAuth();

  const router = useRouter();

  const form = useForm<LoginBody>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const { mutate, isPending } = useLogin({
    onError: () => {
      toast.error("Failed to login.");
    },
    onSuccess: ({ sessionId }) => {
      login(sessionId);
      toast.success("Logged in successfully.");
      router.push("/");
    },
  });

  const onSubmit: SubmitHandler<LoginBody> = async (data) => {
    mutate(data);
  };

  return (
    <>
      <title>Social Network - Login</title>
      <div className="h-screen flex justify-center items-center p-4">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Login</CardTitle>
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                className="space-y-8"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <FormField
                  control={form.control}
                  name="identifier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email/Nickname</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your email or nickname"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your password"
                          type="password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button loading={isPending} type="submit">
                  Login
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
