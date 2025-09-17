import { useState, useEffect } from 'react';
import { Check, ChevronsUpDown, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useUsers } from '@/hooks/useUsers';
import { User as UserType } from '@/services/usersService';

interface UserSelectorProps {
  selectedUser: UserType | null;
  onUserSelect: (user: UserType | null) => void;
  placeholder?: string;
  className?: string;
}

export const UserSelector = ({ 
  selectedUser, 
  onUserSelect, 
  placeholder = "Select user...",
  className 
}: UserSelectorProps) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { users, loading, fetchUsers } = useUsers();

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter(user => 
    user.fullName?.toLowerCase().includes(searchValue.toLowerCase()) ||
    user.email.toLowerCase().includes(searchValue.toLowerCase()) ||
    user.businessName?.toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleSelect = (user: UserType) => {
    onUserSelect(user);
    setOpen(false);
    setSearchValue('');
  };

  const handleClear = () => {
    onUserSelect(null);
    setSearchValue('');
  };

  return (
    <div className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selectedUser ? (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="truncate">
                  {selectedUser.fullName || selectedUser.email}
                </span>
                {selectedUser.businessName && (
                  <span className="text-muted-foreground text-sm">
                    ({selectedUser.businessName})
                  </span>
                )}
              </div>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search users..."
              value={searchValue}
              onValueChange={setSearchValue}
            />
            <CommandList>
              {loading ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  Loading users...
                </div>
              ) : filteredUsers.length === 0 ? (
                <CommandEmpty>No users found.</CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredUsers.map((user) => (
                    <CommandItem
                      key={user.id}
                      value={`${user.fullName || user.email} ${user.businessName || ''}`}
                      onSelect={() => handleSelect(user)}
                      className="flex items-center gap-2"
                    >
                      <Check
                        className={cn(
                          "h-4 w-4",
                          selectedUser?.id === user.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <User className="h-4 w-4" />
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {user.fullName || 'No name'}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {user.email}
                        </span>
                        {user.businessName && (
                          <span className="text-xs text-muted-foreground">
                            {user.businessName}
                          </span>
                        )}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      
      {selectedUser && (
        <div className="mt-2 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="h-8 px-2 text-xs"
          >
            Clear selection
          </Button>
        </div>
      )}
    </div>
  );
};
